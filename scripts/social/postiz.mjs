// Posta no Instagram pelo Postiz do João (API pública: https://docs.postiz.com/public-api).
import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const TIPOS = { '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4' };
const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Devolve undefined sem chave. Lança erro se o Postiz não responde ou se a conta certa não está conectada. */
export async function conectarPostiz() {
  const chave = (process.env.POSTIZ_API_KEY || '').trim();
  if (!chave) return undefined;
  const base = `${(process.env.POSTIZ_URL || 'https://postiz.webmedula.com.br').replace(/\/$/, '')}/api/public/v1`;
  const usuario = process.env.INSTAGRAM_USUARIO || 'rendaonlineorg';

  async function api(caminho, opcoes = {}) {
    const r = await fetch(`${base}${caminho}`, { ...opcoes, headers: { Authorization: chave, ...opcoes.headers }, signal: AbortSignal.timeout(120000) });
    const texto = await r.text();
    if (!r.ok) throw new Error(`Postiz respondeu ${r.status} em ${caminho.split('?')[0]}: ${texto.slice(0, 200)}`);
    return JSON.parse(texto);
  }

  // O Postiz tem canais de outros projetos: só serve o Instagram com este usuário.
  const canais = (await api('/integrations')).filter((c) => String(c.identifier).startsWith('instagram'));
  const canal = canais.find((c) => String(c.profile || '').replace(/^@/, '').toLowerCase() === usuario);
  if (!canal) throw new Error(`o Instagram @${usuario} não está conectado`);
  if (canal.disabled) throw new Error(`o Instagram @${usuario} está desativado no Postiz (reconecte o canal)`);

  async function subir(origem) {
    const local = !origem.startsWith('http');
    let dados;
    if (local) dados = readFileSync(origem);
    else {
      const r = await fetch(origem);
      if (!r.ok) throw new Error(`não consegui baixar ${origem} (${r.status})`);
      dados = Buffer.from(await r.arrayBuffer());
    }
    const form = new FormData();
    form.append('file', new Blob([dados], { type: TIPOS[extname(origem)] }), basename(origem));
    const { id, path } = await api('/upload', { method: 'POST', body: form });
    return { id, path };
  }

  // O Postiz aceita o post e publica em segundo plano: confere se saiu mesmo.
  async function conferir(postId) {
    const agora = Date.now();
    const janela = new URLSearchParams({
      startDate: new Date(agora - 86400000).toISOString(),
      endDate: new Date(agora + 86400000).toISOString(),
    });
    for (let t = 0; t < 20; t++) {
      await new Promise((ok) => setTimeout(ok, 15000));
      let post;
      try {
        post = (await api(`/posts?${janela}`)).posts?.find((p) => p.id === postId);
      } catch (e) {
        console.log(`::warning::${e.message}`);
        continue; // o post já foi aceito; uma consulta que falha não é falha do post
      }
      if (post?.state === 'PUBLISHED') return;
      if (post?.state === 'ERROR') throw new Error('o Postiz não conseguiu publicar (veja o motivo no calendário do Postiz)');
    }
    console.log('::warning::O Postiz aceitou o post, mas ainda não confirmou a publicação.');
  }

  return {
    nome: `@${usuario}`,
    /** arquivos: 1 imagem, várias imagens (carrossel) ou 1 vídeo (Reel). */
    async postar(arquivos, legenda) {
      const image = [];
      for (const a of arquivos) image.push(await subir(a));
      const content = legenda.split('\n').map((l) => `<p>${escapar(l)}</p>`).join('');
      const [r] = await api('/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'now',
          date: new Date().toISOString(),
          shortLink: false,
          tags: [],
          posts: [{
            integration: { id: canal.id },
            value: [{ content, image }],
            settings: { __type: canal.identifier, post_type: 'post', is_trial_reel: false, collaborators: [] },
          }],
        }),
      });
      await conferir(r.postId);
      return r.postId;
    },
  };
}
