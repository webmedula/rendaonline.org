// Worker "licitacoes-api": guarda os editais abertos do PNCP num banco D1 e serve a busca
// da página rendaonline.org/licitacoes/. Também recebe os cadastros do alerta no WhatsApp
// e manda o resumo diário de manhã.
//
// Por que existe: a API de consulta do PNCP leva 15 a 20 s por página de 50 editais e não
// busca por texto. O cron abaixo lê algumas páginas por minuto e grava só o que mudou;
// a página consulta o D1 e responde na hora.
//
// Busca por palavra: usa o índice de texto editais_fts (FTS5). Sem ele, cada busca lia a tabela
// inteira (~15 mil linhas) e o limite grátis do D1 (5 milhões de linhas lidas por dia) estourou
// em 06/12/2026. O índice é criado sozinho pelo cron (garantirIndiceTexto) e, se faltar, a busca
// volta ao LIKE antigo.

const PNCP = 'https://pncp.gov.br/api/consulta/v1/contratacoes/proposta';
const ORIGENS = ['https://rendaonline.org', 'https://www.rendaonline.org', 'http://localhost:4321'];
const DIAS_A_FRENTE = 90; // editais com propostas encerrando nos próximos 90 dias
const PAGINAS_POR_RODADA = 4; // o plano grátis tem 10 ms de CPU por execução
const PARALELO = 4;
const TAM_PAGINA = 50;
const POR_PAGINA_BUSCA = 30;
const DISPENSA = 8;
const VERSAO_FTS = 'v1';
const HORAS_ENTRE_CONTAGENS = 6; // COUNT(*) lê a tabela toda

// ---------- utilidades ----------

const norm = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Agora no horário de Brasília (UTC-3, sem horário de verão), no formato que o PNCP usa. */
function agoraBR(deslocDias = 0) {
  return new Date(Date.now() - 3 * 3600e3 + deslocDias * 864e5).toISOString().slice(0, 19);
}

function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

async function sha(str) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}

function cors(req) {
  const o = req.headers.get('Origin');
  return {
    'Access-Control-Allow-Origin': o && ORIGENS.includes(o) ? o : ORIGENS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(req, body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(req), ...extra },
  });
}

async function lerEstado(db, chave, padrao) {
  const r = await db.prepare('SELECT valor FROM estado WHERE chave = ?').bind(chave).first();
  return r ? JSON.parse(r.valor) : padrao;
}

function gravarEstado(db, chave, valor) {
  return db
    .prepare('INSERT INTO estado (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor')
    .bind(chave, JSON.stringify(valor));
}

// ---------- índice de texto (FTS5) ----------

const PALAVRAS_VAZIAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'para', 'com', 'a', 'o', 'as', 'os', 'por', 'no', 'na']);

/** Palavras de busca: sem acento, só letras e números, sem "de", "para" etc. */
function palavrasDe(texto) {
  return norm(texto)
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(' ')
    .filter((w) => w.length >= 2 && !PALAVRAS_VAZIAS.has(w));
}

/**
 * Expressão FTS5 em que todas as palavras precisam aparecer. Palavras com 3+ letras valem como
 * começo de palavra ("materia" acha "material", "aliment" acha "alimenticios"), como o LIKE fazia.
 */
const exprTodas = (ws) => ws.map((w) => (w.length >= 3 ? `"${w}"*` : `"${w}"`)).join(' AND ');

const SQL_FTS = [
  `CREATE VIRTUAL TABLE IF NOT EXISTS editais_fts USING fts5(objeto_norm, content='editais', content_rowid='rowid', detail=none, columnsize=0)`,
  `CREATE TRIGGER IF NOT EXISTS editais_fts_ai AFTER INSERT ON editais BEGIN
     INSERT INTO editais_fts(rowid, objeto_norm) VALUES (new.rowid, new.objeto_norm);
   END`,
  `CREATE TRIGGER IF NOT EXISTS editais_fts_ad AFTER DELETE ON editais BEGIN
     INSERT INTO editais_fts(editais_fts, rowid, objeto_norm) VALUES ('delete', old.rowid, old.objeto_norm);
   END`,
  `CREATE TRIGGER IF NOT EXISTS editais_fts_au AFTER UPDATE OF objeto_norm ON editais WHEN old.objeto_norm IS NOT new.objeto_norm BEGIN
     INSERT INTO editais_fts(editais_fts, rowid, objeto_norm) VALUES ('delete', old.rowid, old.objeto_norm);
     INSERT INTO editais_fts(rowid, objeto_norm) VALUES (new.rowid, new.objeto_norm);
   END`,
  `INSERT INTO editais_fts(editais_fts) VALUES ('rebuild')`,
];

/** Cria o índice de texto uma vez (lê a tabela uma vez para montar). Roda no cron. */
async function garantirIndiceTexto(db) {
  const v = await lerEstado(db, 'fts', null);
  if (v?.versao === VERSAO_FTS) return false;
  await db.batch([...SQL_FTS.map((s) => db.prepare(s)), gravarEstado(db, 'fts', { versao: VERSAO_FTS, em: new Date().toISOString() })]);
  return true;
}

const semIndice = (e) => /no such table: editais_fts|fts5/i.test(String(e?.message || e));
const limiteD1 = (e) => /daily (row )?(read|write)s? limit|exceeded D1/i.test(String(e?.message || e));

// ---------- coleta (cron) ----------

async function pagina(n, dataFinal, mod) {
  const u = new URL(PNCP);
  u.searchParams.set('dataFinal', dataFinal);
  u.searchParams.set('pagina', String(n));
  u.searchParams.set('tamanhoPagina', String(TAM_PAGINA));
  if (mod) u.searchParams.set('codigoModalidadeContratacao', String(mod));
  const r = await fetch(u, { headers: { Accept: 'application/json', 'User-Agent': 'rendaonline.org/licitacoes' } });
  if (r.status === 204) return { data: [], totalPaginas: 0, totalRegistros: 0 };
  if (!r.ok) throw new Error(`PNCP HTTP ${r.status} na página ${n}`);
  return r.json();
}

function linha(x) {
  const o = x.orgaoEntidade || {};
  const u = x.unidadeOrgao || {};
  const objeto = String(x.objetoCompra || '').slice(0, 2000);
  const e = {
    id: x.numeroControlePNCP,
    cnpj: o.cnpj,
    ano: x.anoCompra,
    seq: x.sequencialCompra,
    numero: x.numeroCompra ?? null,
    objeto,
    objeto_norm: norm(objeto + ' ' + (x.informacaoComplementar || '').slice(0, 500)),
    orgao: o.razaoSocial ?? null,
    municipio: u.municipioNome ?? null,
    municipio_norm: norm(u.municipioNome),
    uf: u.ufSigla ?? null,
    ibge: u.codigoIbge ?? null,
    modalidade_id: x.modalidadeId ?? null,
    modalidade: x.modalidadeNome ?? null,
    valor: typeof x.valorTotalEstimado === 'number' ? x.valorTotalEstimado : null,
    srp: x.srp ? 1 : 0,
    abertura: x.dataAberturaProposta ?? null,
    encerramento: x.dataEncerramentoProposta ?? null,
    link_origem: /^https?:\/\//.test(x.linkSistemaOrigem || '') ? x.linkSistemaOrigem : null,
  };
  e.h = hash(JSON.stringify(e));
  return e;
}

const COLS = ['id', 'cnpj', 'ano', 'seq', 'numero', 'objeto', 'objeto_norm', 'orgao', 'municipio', 'municipio_norm', 'uf', 'ibge', 'modalidade_id', 'modalidade', 'valor', 'srp', 'abertura', 'encerramento', 'link_origem', 'h', 'atualizado', 'criado'];
const UPSERT = `INSERT INTO editais (${COLS.join(',')}) VALUES (${COLS.map(() => '?').join(',')})
  ON CONFLICT(id) DO UPDATE SET ${COLS.filter((c) => c !== 'id' && c !== 'criado').map((c) => `${c} = excluded.${c}`).join(', ')}`;

/** Grava só os editais novos ou alterados de uma página. Devolve quantos gravou. */
async function salvar(db, itens) {
  const linhas = itens.filter((x) => x?.numeroControlePNCP && x.orgaoEntidade?.cnpj).map(linha);
  if (!linhas.length) return 0;
  const ids = linhas.map((l) => l.id);
  const { results } = await db
    .prepare(`SELECT id, h FROM editais WHERE id IN (${ids.map(() => '?').join(',')})`)
    .bind(...ids)
    .all();
  const ja = new Map(results.map((r) => [r.id, r.h]));
  const agora = agoraBR();
  const novos = linhas.filter((l) => ja.get(l.id) !== l.h);
  if (!novos.length) return 0;
  const st = db.prepare(UPSERT);
  await db.batch(novos.map((l) => st.bind(...COLS.map((c) => (c === 'atualizado' || c === 'criado' ? agora : l[c] ?? null)))));
  return novos.length;
}

/** Trava simples no D1 para duas execuções não rodarem a mesma tarefa ao mesmo tempo. */
async function travar(db, chave) {
  const r = await db
    .prepare("INSERT INTO estado (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor WHERE CAST(json_extract(estado.valor, '$.ate') AS INTEGER) < ?")
    .bind('trava:' + chave, JSON.stringify({ ate: Date.now() + 170e3 }), Date.now())
    .run();
  return r.meta.changes > 0;
}

/**
 * Cada execução avança um "cursor": o geral (todas as modalidades) ou o de dispensas
 * (que roda com mais frequência porque é o foco do público MEI).
 */
async function coletar(env, quando) {
  const db = env.DB;
  const criouIndice = await garantirIndiceTexto(db);
  if (criouIndice) return { indiceTexto: 'criado' };

  // Um minuto em cada três começa pelas dispensas; se o cursor preferido já estiver rodando, pega o outro.
  const ordem = new Date(quando).getUTCMinutes() % 3 === 0 ? ['cursor:dispensa', 'cursor:todos'] : ['cursor:todos', 'cursor:dispensa'];
  let chave = null;
  for (const c of ordem) {
    if (await travar(db, c)) {
      chave = c;
      break;
    }
  }
  if (!chave) return { pulou: 'coletas em andamento' };
  const mod = chave === 'cursor:dispensa' ? DISPENSA : null;

  const cur = await lerEstado(db, chave, { proxima: 1, total: 0, voltas: 0, inicio: null, dataFinal: null });
  if (cur.proxima === 1 || !cur.dataFinal) {
    cur.dataFinal = agoraBR(DIAS_A_FRENTE).slice(0, 10).replaceAll('-', '');
    cur.inicio = new Date().toISOString();
  }

  let gravados = 0;
  let lidas = 0;
  let erro = null;
  const fim = cur.total ? Math.min(cur.total, cur.proxima + PAGINAS_POR_RODADA - 1) : cur.proxima + PAGINAS_POR_RODADA - 1;
  const fila = [];
  for (let p = cur.proxima; p <= fim; p++) fila.push(p);
  const feitas = new Set();
  const trabalhador = async () => {
    while (fila.length) {
      const p = fila.shift();
      try {
        const d = await pagina(p, cur.dataFinal, mod);
        if (d.totalPaginas != null) cur.total = d.totalPaginas;
        gravados += await salvar(db, d.data || []);
        lidas++;
        feitas.add(p);
      } catch (e) {
        erro = String(e.message || e);
        fila.length = 0;
      }
    }
  };
  await Promise.all(Array.from({ length: PARALELO }, trabalhador));

  // avança o cursor até a primeira página que falhou
  let p = cur.proxima;
  while (feitas.has(p)) p++;
  cur.proxima = p;
  cur.ultimaRodada = new Date().toISOString();
  if (erro) cur.ultimoErro = { em: cur.ultimaRodada, pagina: cur.proxima, erro };

  const ops = [];
  if (cur.total === 0 || cur.proxima > cur.total) {
    // volta completa: recomeça e limpa o que já encerrou
    cur.voltas = (cur.voltas || 0) + 1;
    cur.ultimaVolta = { inicio: cur.inicio, fim: cur.ultimaRodada, paginas: cur.total };
    cur.proxima = 1;
    ops.push(db.prepare('DELETE FROM editais WHERE encerramento IS NOT NULL AND encerramento < ?').bind(agoraBR()));
    ops.push(db.prepare('DELETE FROM limites WHERE chave < ?').bind('rl:' + new Date(Date.now() - 2 * 3600e3).toISOString().slice(0, 13)));
  }
  ops.push(gravarEstado(db, chave, cur));
  ops.push(db.prepare('UPDATE estado SET valor = ? WHERE chave = ?').bind(JSON.stringify({ ate: 0 }), 'trava:' + chave));
  await db.batch(ops);

  // contagem para a página (só no fim de uma volta e no máximo a cada 6 h: COUNT lê a tabela toda)
  const t = cur.proxima === 1 ? await lerEstado(db, 'total', null) : { em: new Date().toISOString() };
  if (!t || Date.now() - Date.parse(t.em) > HORAS_ENTRE_CONTAGENS * 3600e3) {
    const c = await db.prepare('SELECT COUNT(*) AS n FROM editais').first();
    await gravarEstado(db, 'total', { n: c.n, em: new Date().toISOString() }).run();
  }
  return { chave, lidas, gravados, proxima: cur.proxima, total: cur.total, erro };
}

// ---------- busca ----------

const CAMPOS_BUSCA = 'e.id, e.cnpj, e.ano, e.seq, e.numero, e.objeto, e.orgao, e.municipio, e.uf, e.modalidade_id, e.modalidade, e.valor, e.srp, e.abertura, e.encerramento, e.link_origem';

async function buscar(req, env, url) {
  const q = url.searchParams;
  const palavras = palavrasDe(q.get('q')).slice(0, 6);
  const uf = (q.get('uf') || '').toUpperCase();
  const mun = norm(q.get('mun'));
  const mod = parseInt(q.get('mod') || '', 10);
  const vmax = parseFloat(q.get('vmax') || '');
  const ate = q.get('ate') || ''; // AAAA-MM-DD
  const offset = Math.max(0, Math.min(2000, parseInt(q.get('offset') || '0', 10) || 0));

  const where = ['e.encerramento >= ?'];
  const args = [agoraBR()];
  if (/^[A-Z]{2}$/.test(uf)) {
    where.push('e.uf = ?');
    args.push(uf);
  }
  if (Number.isInteger(mod)) {
    where.push('e.modalidade_id = ?');
    args.push(mod);
  }
  if (mun) {
    where.push('e.municipio_norm LIKE ?');
    args.push(`%${mun}%`);
  }
  if (Number.isFinite(vmax) && vmax > 0) {
    where.push('e.valor IS NOT NULL AND e.valor > 0 AND e.valor <= ?');
    args.push(vmax);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(ate)) {
    where.push('e.encerramento <= ?');
    args.push(ate + 'T23:59:59');
  }
  const fim = `ORDER BY e.encerramento ASC LIMIT ? OFFSET ?`;
  const pag = [POR_PAGINA_BUSCA + 1, offset];

  let results;
  if (palavras.length) {
    try {
      // CROSS JOIN obriga o SQLite a partir do índice de texto: lê só os editais que têm as palavras.
      ({ results } = await env.DB
        .prepare(`SELECT ${CAMPOS_BUSCA} FROM editais_fts CROSS JOIN editais e ON e.rowid = editais_fts.rowid
          WHERE editais_fts MATCH ? AND ${where.join(' AND ')} ${fim}`)
        .bind(exprTodas(palavras), ...args, ...pag)
        .all());
    } catch (e) {
      if (!semIndice(e)) throw e;
      const w = [...where, ...palavras.map(() => 'e.objeto_norm LIKE ?')];
      ({ results } = await env.DB
        .prepare(`SELECT ${CAMPOS_BUSCA} FROM editais e WHERE ${w.join(' AND ')} ${fim}`)
        .bind(...args, ...palavras.map((p) => `%${p}%`), ...pag)
        .all());
    }
  } else {
    ({ results } = await env.DB.prepare(`SELECT ${CAMPOS_BUSCA} FROM editais e WHERE ${where.join(' AND ')} ${fim}`).bind(...args, ...pag).all());
  }
  const total = await lerEstado(env.DB, 'total', null);
  return json(
    req,
    { itens: results.slice(0, POR_PAGINA_BUSCA), mais: results.length > POR_PAGINA_BUSCA, offset, base: total },
    200,
    { 'Cache-Control': 'public, max-age=300' },
  );
}

async function status(req, env) {
  const [todos, dispensa, total, fts] = await Promise.all([
    lerEstado(env.DB, 'cursor:todos', null),
    lerEstado(env.DB, 'cursor:dispensa', null),
    lerEstado(env.DB, 'total', null),
    lerEstado(env.DB, 'fts', null),
  ]);
  return json(req, { total, todos, dispensa, fts }, 200, { 'Cache-Control': 'no-store' });
}

// ---------- cadastro do alerta no WhatsApp ----------

const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');

async function cadastrar(req, env, ctx) {
  let b;
  try {
    b = await req.json();
  } catch {
    return json(req, { ok: false, erro: 'Dados inválidos.' }, 400);
  }
  const txt = (k, max) => String(b?.[k] ?? '').replace(/[\x00-\x1F\x7F]+/g, ' ').trim().slice(0, max);
  if (txt('site', 50)) return json(req, { ok: true }); // armadilha para robôs

  const nome = txt('nome', 80);
  let whats = txt('whatsapp', 30).replace(/\D+/g, '');
  const uf = txt('uf', 2).toUpperCase();
  const municipio = txt('municipio', 80);
  const interesses = txt('interesses', 300);
  const soDispensa = ['1', 'true', 'on', 'sim'].includes(txt('so_dispensa', 5)) ? 1 : 0;
  const aceite = ['1', 'true', 'on', 'sim'].includes(txt('consentimento', 5));

  const erros = [];
  if (nome.length < 2) erros.push('Informe seu nome.');
  if (whats.length < 10 || whats.length > 13) erros.push('WhatsApp com DDD, só números.');
  if (uf && !UFS.includes(uf)) erros.push('UF inválida.');
  if (!aceite) erros.push('Marque a caixa de aceite para receber os alertas.');
  if (erros.length) return json(req, { ok: false, erro: erros.join(' ') }, 422);
  if (whats.length <= 11) whats = '55' + whats;

  const ip = req.headers.get('CF-Connecting-IP') || '';
  const chave = 'rl:' + new Date().toISOString().slice(0, 13) + ':' + (await sha(ip));
  const r = await env.DB
    .prepare('INSERT INTO limites (chave, n) VALUES (?, 1) ON CONFLICT(chave) DO UPDATE SET n = n + 1 RETURNING n')
    .bind(chave)
    .first();
  if (r.n > 8) return json(req, { ok: false, erro: 'Muitos envios. Tente de novo mais tarde.' }, 429);

  const agora = new Date().toISOString();
  await env.DB
    .prepare(
      `INSERT INTO alertas (whatsapp, nome, uf, municipio, interesses, so_dispensa, origem, utm, criado, atualizado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(whatsapp) DO UPDATE SET nome = excluded.nome, uf = excluded.uf, municipio = excluded.municipio,
         interesses = excluded.interesses, so_dispensa = excluded.so_dispensa, atualizado = excluded.atualizado, ativo = 1`,
    )
    .bind(whats, nome, uf || null, municipio || null, interesses || null, soDispensa, txt('origem', 200), txt('utm', 300), agora, agora)
    .run();
  if (temCanal(env)) {
    const a = await env.DB.prepare('SELECT * FROM alertas WHERE whatsapp = ?').bind(whats).first();
    if (a && !a.boas_vindas) {
      ctx.waitUntil(
        enviarWhats(env, whats, textoBoasVindas(a), 'boas-vindas')
          .then(() => env.DB.prepare('UPDATE alertas SET boas_vindas = ? WHERE id = ?').bind(new Date().toISOString(), a.id).run())
          .catch((e) => console.error('boas-vindas', String(e))),
      );
    }
  }
  return json(req, { ok: true });
}

// ---------- resumo diário no WhatsApp ----------

const SITE = 'https://rendaonline.org';
const MAX_ITENS_RESUMO = 5;
const LOTE_RESUMO = 15;

const temCanal = (env) => Boolean((env.EVOLUTION_URL && env.EVOLUTION_INSTANCE && env.EVOLUTION_KEY) || env.WEBHOOK_URL);

async function enviarWhats(env, numero, texto, tipo = 'alerta') {
  if (env.EVOLUTION_URL && env.EVOLUTION_INSTANCE && env.EVOLUTION_KEY) {
    const r = await fetch(`${env.EVOLUTION_URL.replace(/\/$/, '')}/message/sendText/${encodeURIComponent(env.EVOLUTION_INSTANCE)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: env.EVOLUTION_KEY },
      body: JSON.stringify({ number: numero, text: texto, linkPreview: false, textMessage: { text: texto } }),
    });
    if (!r.ok) throw new Error(`Evolution HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return { ok: true };
  }
  if (env.WEBHOOK_URL) {
    const r = await fetch(env.WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo, numero, texto }) });
    if (!r.ok) throw new Error(`Webhook HTTP ${r.status}`);
    return { ok: true };
  }
  return { ok: false, simulado: true };
}

/** Interesses do alerta em grupos de palavras ("material de limpeza, merenda" vira [[material, limpeza], [merenda]]). */
function termos(interesses) {
  return String(interesses || '')
    .split(/[,;\/\n]+| ou /i)
    .map((t) => palavrasDe(t).filter((w) => w.length >= 3))
    .filter((ws) => ws.length)
    .slice(0, 8);
}

function filtroAlerta(a) {
  const where = ['e.encerramento >= ?', 'e.criado >= ?', 'NOT EXISTS (SELECT 1 FROM envios v WHERE v.alerta_id = ? AND v.edital_id = e.id)'];
  const args = [agoraBR(), agoraBR(-3), a.id];
  if (a.uf) {
    where.push('e.uf = ?');
    args.push(a.uf);
  }
  if (a.so_dispensa) where.push('e.modalidade_id = 8');
  const ts = termos(a.interesses);
  // Expressão do índice de texto: qualquer um dos grupos, com todas as palavras do grupo.
  const match = ts.length ? ts.map((ws) => `(${exprTodas(ws)})`).join(' OR ') : null;
  // Equivalente com LIKE, se o índice ainda não existir.
  const like = ts.length ? { sql: '(' + ts.map((ws) => '(' + ws.map(() => 'e.objeto_norm LIKE ?').join(' AND ') + ')').join(' OR ') + ')', args: ts.flat().map((w) => `%${w}%`) } : null;
  return { where: where.join(' AND '), args, ts, match, like };
}

const curto = (s, n) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
};
const reais = (v) => (v && v >= 1 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }) : 'valor não informado');
const diaHora = (s) => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)} às ${s.slice(11, 16)}` : 'prazo não informado');
const primeiroNome = (n) => String(n || '').trim().split(/\s+/)[0];

function linkBusca(a, ts) {
  const p = new URLSearchParams();
  if (ts.length === 1) p.set('q', ts[0].join(' '));
  if (a.uf) p.set('uf', a.uf);
  if (a.so_dispensa) p.set('mod', '8');
  p.set('utm_source', 'whatsapp');
  p.set('utm_medium', 'alerta');
  return `${SITE}/licitacoes/?${p}`;
}

async function montarResumo(db, a) {
  const f = filtroAlerta(a);
  const cols = 'e.id, e.cnpj, e.ano, e.seq, e.objeto, e.orgao, e.municipio, e.uf, e.modalidade_id, e.valor, e.encerramento';
  let results;
  if (f.match) {
    try {
      ({ results } = await db
        .prepare(`SELECT ${cols} FROM editais_fts CROSS JOIN editais e ON e.rowid = editais_fts.rowid WHERE editais_fts MATCH ? AND ${f.where} ORDER BY e.encerramento ASC LIMIT ?`)
        .bind(f.match, ...f.args, MAX_ITENS_RESUMO + 1)
        .all());
    } catch (e) {
      if (!semIndice(e)) throw e;
      ({ results } = await db
        .prepare(`SELECT ${cols} FROM editais e WHERE ${f.where} AND ${f.like.sql} ORDER BY e.encerramento ASC LIMIT ?`)
        .bind(...f.args, ...f.like.args, MAX_ITENS_RESUMO + 1)
        .all());
    }
  } else {
    ({ results } = await db.prepare(`SELECT ${cols} FROM editais e WHERE ${f.where} ORDER BY e.encerramento ASC LIMIT ?`).bind(...f.args, MAX_ITENS_RESUMO + 1).all());
  }
  if (!results.length) return null;
  const itens = results.slice(0, MAX_ITENS_RESUMO);
  const linhas = itens.map(
    (e, i) => `*${i + 1}.* ${curto(e.objeto, 140)}
${curto(e.orgao, 60)} · ${e.municipio}/${e.uf}
${e.modalidade_id === 8 ? 'Dispensa · ' : ''}${reais(e.valor)} · propostas até ${diaHora(e.encerramento)}
https://pncp.gov.br/app/editais/${e.cnpj}/${e.ano}/${e.seq}`,
  );
  const mais = results.length > MAX_ITENS_RESUMO ? '\nTem mais licitações para você. ' : '\n';
  const texto =
    `Bom dia, ${primeiroNome(a.nome)}! ${itens.length === 1 ? 'Abriu 1 licitação' : `Abriram ${itens.length}${results.length > MAX_ITENS_RESUMO ? '+' : ''} licitações`} que combinam com o seu alerta:

` +
    linhas.join('\n\n') +
    `
${mais}Veja todas no site: ${linkBusca(a, f.ts)}

_Para parar os alertas, responda SAIR._`;
  return { texto, ids: itens.map((e) => e.id) };
}

async function enviarResumos(env) {
  const db = env.DB;
  if (!temCanal(env)) return { pulou: 'sem canal configurado' };
  if (!(await travar(db, 'envio'))) return { pulou: 'envio em andamento' };
  const hoje = agoraBR().slice(0, 10);
  const { results: pessoas } = await db
    .prepare('SELECT * FROM alertas WHERE ativo = 1 AND (ultimo_envio IS NULL OR ultimo_envio < ?) ORDER BY id LIMIT ?')
    .bind(hoje, LOTE_RESUMO)
    .all();
  let enviados = 0;
  const erros = [];
  for (const a of pessoas) {
    try {
      const r = await montarResumo(db, a);
      if (r) {
        await enviarWhats(env, a.whatsapp, r.texto);
        enviados++;
        const agora = new Date().toISOString();
        const st = db.prepare('INSERT OR IGNORE INTO envios (alerta_id, edital_id, em) VALUES (?, ?, ?)');
        await db.batch(r.ids.map((id) => st.bind(a.id, id, agora)));
        await new Promise((ok) => setTimeout(ok, 2e3 + Math.random() * 3e3));
      }
      await db.prepare('UPDATE alertas SET ultimo_envio = ? WHERE id = ?').bind(hoje, a.id).run();
    } catch (e) {
      erros.push(`${a.id}: ${String(e.message || e).slice(0, 120)}`);
      if (erros.length >= 3) break;
    }
  }
  await db.prepare('UPDATE estado SET valor = ? WHERE chave = ?').bind(JSON.stringify({ ate: 0 }), 'trava:envio').run();
  await gravarEstado(db, 'ultimo_envio', { em: new Date().toISOString(), pessoas: pessoas.length, enviados, erros }).run();
  return { pessoas: pessoas.length, enviados, erros };
}

function textoBoasVindas(a) {
  const onde = a.uf ? ` em ${a.uf}` : ' no Brasil todo';
  const oque = a.interesses ? `: *${curto(a.interesses, 120)}*` : '';
  return `Olá, ${primeiroNome(a.nome)}! Aqui é o Renda Online. Seu alerta de licitações está ativo${oque}${onde}${a.so_dispensa ? ', só dispensas' : ''}.

Toda manhã, se abrir licitação que combina com você, eu mando um resumo aqui (no máximo uma mensagem por dia).

Responda *OK* para confirmar que recebeu. Para parar quando quiser, responda *SAIR*.`;
}

/** Respostas no WhatsApp (webhook da Evolution API): SAIR desliga o alerta, OK confirma. */
async function receberWhats(req, env, url) {
  if (!env.WEBHOOK_TOKEN || url.searchParams.get('token') !== env.WEBHOOK_TOKEN) return json(req, { ok: false }, 401);
  const b = await req.json().catch(() => null);
  const d = Array.isArray(b?.data) ? b.data[0] : b?.data;
  if (!d || d.key?.fromMe) return json(req, { ok: true });
  const numero = String(d.key?.remoteJid || '').split('@')[0].replace(/\D+/g, '');
  const texto = norm(d.message?.conversation || d.message?.extendedTextMessage?.text || '');
  if (!numero || !texto) return json(req, { ok: true });
  const a = await env.DB.prepare('SELECT * FROM alertas WHERE whatsapp = ?').bind(numero).first();
  if (!a) return json(req, { ok: true });
  if (/^(sair|parar|pare|cancelar|stop|descadastrar)\b/.test(texto)) {
    await env.DB.prepare('UPDATE alertas SET ativo = 0, atualizado = ? WHERE id = ?').bind(new Date().toISOString(), a.id).run();
    await enviarWhats(env, numero, 'Pronto, você não vai mais receber alertas de licitações. Se mudar de ideia, é só se cadastrar de novo em rendaonline.org/licitacoes/', 'saida').catch(() => {});
  } else if (/^(ok|sim|confirmo|confirmar|blz|beleza)\b/.test(texto) && !a.confirmado) {
    await env.DB.prepare('UPDATE alertas SET confirmado = 1 WHERE id = ?').bind(a.id).run();
  }
  return json(req, { ok: true });
}

async function admin(req, env, url) {
  if (!env.TOKEN_ADMIN || req.headers.get('Authorization') !== `Bearer ${env.TOKEN_ADMIN}`) return json(req, { ok: false }, 401);
  const numero = (url.searchParams.get('whatsapp') || '').replace(/\D+/g, '');
  const a = numero ? await env.DB.prepare('SELECT * FROM alertas WHERE whatsapp = ?').bind(numero).first() : null;
  if (url.pathname === '/api/admin/previa') {
    if (!a) return json(req, { ok: false, erro: 'Cadastro não encontrado.' }, 404);
    return json(req, { ok: true, boasVindas: textoBoasVindas(a), resumo: await montarResumo(env.DB, a), canal: temCanal(env) });
  }
  if (url.pathname === '/api/admin/enviar-teste' && req.method === 'POST') {
    if (!a) return json(req, { ok: false, erro: 'Cadastro não encontrado.' }, 404);
    const r = await montarResumo(env.DB, a);
    return json(req, { ok: true, envio: await enviarWhats(env, a.whatsapp, r ? r.texto : textoBoasVindas(a), 'teste') });
  }
  if (url.pathname === '/api/admin/resumos' && req.method === 'POST') return json(req, await enviarResumos(env));
  if (url.pathname === '/api/admin/cadastros') {
    const { results } = await env.DB.prepare('SELECT id, nome, whatsapp, uf, interesses, so_dispensa, ativo, confirmado, ultimo_envio, criado FROM alertas ORDER BY id DESC LIMIT 500').all();
    return json(req, { ok: true, total: results.length, cadastros: results });
  }
  if (url.pathname === '/api/admin/indice-texto' && req.method === 'POST') {
    // Refaz o índice de texto do zero (se algum dia ficar fora de sincronia com a tabela).
    await env.DB.prepare(`INSERT INTO editais_fts(editais_fts) VALUES ('rebuild')`).run();
    return json(req, { ok: true });
  }
  return json(req, { ok: false }, 404);
}

// ---------- entrada ----------

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    try {
      if (url.pathname === '/api/editais' && req.method === 'GET') return await buscar(req, env, url);
      if (url.pathname === '/api/status' && req.method === 'GET') return await status(req, env);
      if (url.pathname === '/api/alertas' && req.method === 'POST') return await cadastrar(req, env, ctx);
      if (url.pathname === '/api/whatsapp' && req.method === 'POST') return await receberWhats(req, env, url);
      if (url.pathname.startsWith('/api/admin/')) return await admin(req, env, url);
      if (url.pathname === '/api/coletar' && req.method === 'POST' && env.TOKEN_ADMIN && req.headers.get('Authorization') === `Bearer ${env.TOKEN_ADMIN}`) {
        return json(req, await coletar(env, Date.now()));
      }
      return json(req, { ok: false, erro: 'Não encontrado.' }, 404);
    } catch (e) {
      console.error(e);
      if (limiteD1(e)) {
        return json(req, { ok: false, erro: 'A busca atingiu o limite de consultas de hoje e volta às 21h (horário de Brasília).' }, 503, { 'Retry-After': '3600' });
      }
      return json(req, { ok: false, erro: 'Erro interno. Tente de novo em instantes.' }, 500);
    }
  },

  async scheduled(evento, env, ctx) {
    const horaBR = (new Date(evento.scheduledTime).getUTCHours() + 21) % 24;
    const tarefas = [coletar(env, evento.scheduledTime)];
    if (horaBR >= 8 && horaBR < 11) tarefas.push(enviarResumos(env));
    const r = await Promise.allSettled(tarefas);
    console.log(JSON.stringify(r.map((x) => x.value ?? String(x.reason))));
  },
};
