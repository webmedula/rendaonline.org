#!/usr/bin/env node
// Robô de postagem do Renda Online no Facebook e no Instagram (API oficial da Meta).
// Roda no GitHub Actions (.github/workflows/redes-sociais.yml). Sem segredo configurado, só mostra o que postaria.
//
// Variáveis:
//   META_PAGE_TOKEN  token de acesso da Página do Facebook (segredo). Página e Instagram são descobertos por ele.
//   MODO             "publicar" (padrão) ou "teste" (não posta nada, só mostra)
//   POSTIZ_API_KEY   chave da API do Postiz (segredo, opcional). Com ela e o Instagram conectado no Postiz,
//                    o Instagram sai pelo Postiz; sem ela, sai direto pela Meta, como o Facebook.
//   POSTIZ_URL       endereço do Postiz (padrão https://postiz.webmedula.com.br)
//   PLATAFORMAS      "facebook,facebook_reels,instagram_carrossel,instagram_reels" (padrão; "instagram" = imagem única)
//   ITEM             id de um item específico para postar agora (opcional)
//   FILA_URL         padrão https://rendaonline.org/social/fila.json
import { readFileSync, writeFileSync, appendFileSync, statSync } from 'node:fs';
import { baixarVideo, gerarReel, gerarReelCenas, temFfmpeg } from './reel.mjs';
import { conectarPostiz } from './postiz.mjs';

const GRAPH = `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || 'v23.0'}`;
const TOKEN = (process.env.META_PAGE_TOKEN || '').trim();
const MODO = process.env.MODO === 'teste' ? 'teste' : 'publicar';
const PLATAFORMAS = (process.env.PLATAFORMAS || 'facebook,facebook_reels,instagram_carrossel,instagram_reels').split(',').map((s) => s.trim()).filter(Boolean);
const ITEM = (process.env.ITEM || '').trim();
const FILA_URL = process.env.FILA_URL || 'https://rendaonline.org/social/fila.json';
const ESTADO = process.env.ESTADO || 'social/publicados.json';
const DIA = 86400000;
const NOVO_ATE = 4 * DIA; // artigo publicado há menos de 4 dias fura a fila
const REPETIR_APOS = 30 * DIA; // conteúdo antigo volta a circular depois de 30 dias
// Artigos de antes da estreia do robô entram na fila normal (senão os 16 primeiros passariam na frente de tudo).
const ESTREIA = Date.parse('2026-11-15T00:00:00Z');
// O agendamento do GitHub atrasa horas (posts saíam de madrugada). Então o robô roda de hora em hora
// e só posta dentro da janela de Brasília, respeitando um intervalo mínimo e um limite por dia.
const JANELA = { inicio: 8, fim: 21 }; // horas de Brasília (posta das 8h às 21h59)
const RITMO = {
  facebook: { porDia: 2, intervaloH: 5 },
  instagram: { porDia: 1, intervaloH: 10 },
  instagram_carrossel: { porDia: 1, intervaloH: 20, inicio: 8, fim: 13 },
  // Instagram: carrossel de manhã e Reel no fim do dia. Reels: 1 por dia, é o formato que chega a quem não segue a página.
  facebook_reels: { porDia: 1, intervaloH: 20, inicio: 11, fim: 20 },
  instagram_reels: { porDia: 1, intervaloH: 20, inicio: 17, fim: 21 },
};
const horaBrasilia = (t) => new Date(t - 3 * 3600000).getUTCHours();
const diaBrasilia = (t) => new Date(t - 3 * 3600000).toISOString().slice(0, 10);
function foraDoRitmo(plat, feitos, agora) {
  const r = RITMO[plat];
  const h = horaBrasilia(agora);
  const ini = r?.inicio ?? JANELA.inicio;
  const fim = r?.fim ?? JANELA.fim;
  if (h < ini || h > fim) return `fora da janela (${h}h em Brasília; posta das ${ini}h às ${fim}h59)`;
  if (!r) return '';
  const datas = Object.values(feitos).map((d) => Date.parse(d)).filter(Number.isFinite);
  const hoje = datas.filter((t) => diaBrasilia(t) === diaBrasilia(agora)).length;
  if (hoje >= r.porDia) return `já postou ${hoje} hoje (limite ${r.porDia})`;
  const ultima = Math.max(0, ...datas);
  if (agora - ultima < r.intervaloH * 3600000) return `última postagem há menos de ${r.intervaloH}h`;
  return '';
}

const resumo = [];
const log = (s = '') => { console.log(s); resumo.push(s); };

async function graph(path, params = {}, method = 'GET') {
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  const url = method === 'GET' ? `${GRAPH}/${path}?${body}` : `${GRAPH}/${path}`;
  const r = await fetch(url, method === 'GET' ? {} : { method, body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) {
    const e = j.error || {};
    const dica = e.code === 190 ? ' (token inválido ou expirado: gere outro e atualize o segredo META_PAGE_TOKEN)' : e.code === 10 || e.code === 200 ? ' (falta permissão no token)' : '';
    throw new Error(`${e.message || r.status}${dica}`);
  }
  return j;
}

function escolher(itens, feitos, agora) {
  if (ITEM) return itens.find((i) => i.id === ITEM);
  const novos = itens
    .filter((i) => i.tipo === 'artigo' && !feitos[i.id] && Date.parse(i.data) >= ESTREIA && agora - Date.parse(i.data) < NOVO_ATE)
    .sort((a, b) => b.data.localeCompare(a.data));
  if (novos.length) return novos[0];
  const nunca = itens.filter((i) => !feitos[i.id]).sort((a, b) => a.prioridade - b.prioridade || b.data.localeCompare(a.data));
  if (nunca.length) return nunca[0];
  const antigos = itens
    .filter((i) => i.repetir && agora - Date.parse(feitos[i.id]) > REPETIR_APOS)
    .sort((a, b) => Date.parse(feitos[a.id]) - Date.parse(feitos[b.id]));
  return antigos[0];
}

const kitValido = (item, agora) => item.kit && (!item.kit.ate || diaBrasilia(agora) <= item.kit.ate);

/** O que cada formato usa: o kit feito à mão enquanto vale, senão o gerado pelo site. */
function material(plat, item, agora) {
  const kit = kitValido(item, agora) ? item.kit : undefined;
  const reel = plat.endsWith('_reels');
  const usaKit = kit && (reel ? kit.video : plat === 'instagram_carrossel');
  return {
    imagens: plat === 'instagram_carrossel' ? (kit?.carrossel ?? item.carrossel) : [item.imagens.instagram],
    video: reel ? kit?.video : undefined,
    cenas: reel ? item.carrossel : undefined,
    // A legenda do kit é do Instagram ("link na bio"); no Facebook vai a legenda com o link.
    legenda: plat.startsWith('instagram') ? (usaKit ? kit.legenda : item.legendas.instagram) : item.legendas.facebook,
  };
}

/** Só o que ainda vale na data e, no carrossel, só o que tem carrossel. */
function candidatos(plat, itens, estado, agora) {
  const par = { instagram_reels: 'instagram_carrossel', instagram_carrossel: 'instagram_reels' }[plat];
  return itens.filter((i) => {
    if (i.ate && diaBrasilia(agora) > i.ate) return false;
    if (plat === 'instagram_carrossel' && !material(plat, i, agora).imagens) return false;
    // O mesmo assunto não sai em carrossel e Reel na mesma semana.
    const outro = par && Date.parse(estado[par]?.[i.id]);
    return !(outro && agora - outro < 7 * DIA);
  });
}

async function imagemNoAr(url) {
  const r = await fetch(url, { method: 'HEAD' });
  return r.ok && (r.headers.get('content-type') || '').includes('image/jpeg');
}

async function postarFacebook(pageId, item) {
  const r = await graph(`${pageId}/photos`, { url: item.imagens.instagram, message: item.legendas.facebook }, 'POST');
  return r.post_id || r.id;
}

async function esperarContainer(id, oque) {
  for (let t = 0; ; t++) {
    const s = await graph(id, { fields: 'status_code,status' });
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR') throw new Error(`o Instagram recusou ${oque} (${s.status || 'sem detalhe'})`);
    if (t > 60) throw new Error(`o Instagram demorou demais para processar ${oque}`);
    await new Promise((ok) => setTimeout(ok, 5000));
  }
}

async function postarInstagram(igId, imagens, legenda) {
  let c;
  if (imagens.length === 1) {
    c = await graph(`${igId}/media`, { image_url: imagens[0], caption: legenda }, 'POST');
  } else {
    const filhos = [];
    for (const image_url of imagens) filhos.push((await graph(`${igId}/media`, { image_url, is_carousel_item: 'true' }, 'POST')).id);
    for (const f of filhos) await esperarContainer(f, 'uma imagem do carrossel');
    c = await graph(`${igId}/media`, { media_type: 'CAROUSEL', children: filhos.join(','), caption: legenda }, 'POST');
  }
  await esperarContainer(c.id, 'a postagem');
  const p = await graph(`${igId}/media_publish`, { creation_id: c.id }, 'POST');
  return p.id;
}

// Envia o arquivo de vídeo para o servidor de upload da Meta (rupload).
async function enviarVideo(url, arquivo) {
  const dados = readFileSync(arquivo);
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `OAuth ${TOKEN}`, offset: '0', file_size: String(statSync(arquivo).size) },
    body: dados,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error || j.success === false) throw new Error(`upload do vídeo falhou: ${j.error?.message || j.debug_info?.message || r.status}`);
  return j;
}

async function postarFacebookReel(pageId, item, video) {
  const ini = await graph(`${pageId}/video_reels`, { upload_phase: 'start' }, 'POST');
  await enviarVideo(ini.upload_url || `https://rupload.facebook.com/video-upload/${GRAPH.split('/').pop()}/${ini.video_id}`, video);
  await graph(`${pageId}/video_reels`, {
    upload_phase: 'finish', video_id: ini.video_id, video_state: 'PUBLISHED', description: item.legendas.facebook,
  }, 'POST');
  return ini.video_id;
}

async function postarInstagramReel(igId, legenda, video) {
  const c = await graph(`${igId}/media`, {
    media_type: 'REELS', upload_type: 'resumable', caption: legenda, share_to_feed: 'true',
  }, 'POST');
  await enviarVideo(c.uri || `https://rupload.facebook.com/ig-api-upload/${GRAPH.split('/').pop()}/${c.id}`, video);
  await esperarContainer(c.id, 'o vídeo');
  const p = await graph(`${igId}/media_publish`, { creation_id: c.id }, 'POST');
  return p.id;
}

// O site às vezes demora a responder: tenta 3 vezes antes de desistir.
async function lerFila() {
  for (let t = 1; ; t++) {
    try {
      const r = await fetch(`${FILA_URL}?t=${Date.now()}`);
      if (!r.ok) throw new Error(`fila.json respondeu ${r.status}`);
      return await r.json();
    } catch (e) {
      if (t === 3) throw e;
      await new Promise((ok) => setTimeout(ok, t * 10000));
    }
  }
}

async function main() {
  const estado = JSON.parse(readFileSync(ESTADO, 'utf8'));
  const fila = await lerFila();
  const itens = fila.itens;
  const agora = Date.now();
  log(`## Redes sociais (${MODO})`);
  log(`Fila: ${itens.length} itens no site.`);

  let pageId, igId;
  if (!TOKEN) {
    log('');
    log('⚠️ Segredo META_PAGE_TOKEN ainda não configurado: nada foi postado. Abaixo, o que seria postado.');
  } else {
    const me = await graph('me', { fields: 'id,name,instagram_business_account{id,username}' });
    pageId = me.id;
    igId = me.instagram_business_account?.id;
    log(`Página: ${me.name} (${pageId}). Instagram: ${igId ? '@' + me.instagram_business_account.username : 'não ligado à Página'}.`);
    // O próprio token diz quando expira e quais permissões tem.
    try {
      const dbg = (await graph('debug_token', { input_token: TOKEN })).data || {};
      const exp = dbg.expires_at ? new Date(dbg.expires_at * 1000).toISOString().slice(0, 10) : 'nunca';
      const precisa = ['pages_manage_posts', 'pages_read_engagement', 'instagram_basic', 'instagram_content_publish'];
      const faltam = precisa.filter((p) => !(dbg.scopes || []).includes(p));
      log(`Token: tipo ${dbg.type || '?'}, expira ${exp}. Permissões faltando: ${faltam.length ? faltam.join(', ') : 'nenhuma'}.`);
      if (dbg.expires_at) console.log(`::warning::O token expira em ${exp}. Gere um token de Página que não expira.`);
      if (faltam.length) console.log(`::warning::Faltam permissões no token: ${faltam.join(', ')}`);
    } catch (e) {
      log(`Token: não consegui conferir a validade (${e.message}).`);
    }
  }

  // Instagram pelo Postiz quando estiver configurado; senão, direto pela Meta.
  let postiz;
  if (PLATAFORMAS.some((p) => p.startsWith('instagram'))) {
    try {
      postiz = await conectarPostiz();
      log(`Instagram via: ${postiz ? `Postiz (${postiz.nome})` : 'Meta direto (POSTIZ_API_KEY não configurada)'}.`);
    } catch (e) {
      log(`Instagram via: Meta direto (Postiz indisponível: ${e.message}).`);
      console.log(`::warning::Postiz: ${e.message}. O Instagram saiu direto pela Meta.`);
    }
  }

  let falhas = 0;
  for (const plat of PLATAFORMAS) {
    estado[plat] ??= {};
    const espera = ITEM || MODO === 'teste' ? '' : foraDoRitmo(plat, estado[plat], agora);
    if (espera) { log(''); log(`### ${plat}`); log(`Aguardando: ${espera}.`); continue; }
    const item = escolher(ITEM ? itens : candidatos(plat, itens, estado, agora), estado[plat], agora);
    log('');
    log(`### ${plat}`);
    if (!item) { log('Nada para postar agora.'); continue; }
    log(`Escolhido: **${item.titulo}** (${item.id})`);
    log('```');
    const m = material(plat, item, agora);
    log(m.legenda);
    log('```');
    if (!m.imagens) { log('Pulado: este conteúdo não tem carrossel.'); continue; }
    log(m.video ? `Vídeo do kit: ${m.video}` : `Imagens (${m.imagens.length}): ${m.imagens[0]}`);
    const viaPostiz = plat.startsWith('instagram') && postiz;
    if ((!TOKEN && !viaPostiz) || MODO === 'teste') continue;
    if (plat.startsWith('instagram') && !viaPostiz && !igId) { log('Pulado: o Instagram não está ligado à Página do Facebook.'); continue; }
    try {
      if (!(await imagemNoAr(m.imagens[0]))) throw new Error('a imagem ainda não está no ar (deploy pendente?)');
      let id;
      if (plat.endsWith('_reels')) {
        if (!temFfmpeg()) throw new Error('ffmpeg não está instalado no runner');
        const video = m.video ? await baixarVideo(m.video) : m.cenas ? await gerarReelCenas(m.cenas) : await gerarReel(item.imagens.instagram);
        log(`Vídeo pronto (${Math.round(statSync(video).size / 1024)} KB).`);
        if (plat === 'facebook_reels') id = await postarFacebookReel(pageId, item, video);
        else id = viaPostiz ? await postiz.postar([video], m.legenda) : await postarInstagramReel(igId, m.legenda, video);
      } else {
        if (plat === 'facebook') id = await postarFacebook(pageId, item);
        else id = viaPostiz ? await postiz.postar(m.imagens, m.legenda) : await postarInstagram(igId, m.imagens, m.legenda);
      }
      estado[plat][item.id] = new Date().toISOString();
      log(`✅ Publicado (id ${id}).`);
    } catch (e) {
      falhas++;
      log(`❌ Falhou: ${e.message}`);
      console.log(`::error::${plat}: ${e.message}`);
    }
  }

  writeFileSync(ESTADO, JSON.stringify(estado, null, 2) + '\n');
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, resumo.join('\n') + '\n');
  if (falhas) process.exit(1);
}

main().catch((e) => {
  console.log(`::error::${e.message}`);
  process.exit(1);
});
