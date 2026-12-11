// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { redirectsRedes } from './redirects-redes.mjs';
import { linksCurtos } from './links-curtos.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { VALORES_SALARIO, slugValor } from './src/lib/valores.mjs';
import { ESTADOS, RAMOS, ARQUIVO_SNAPSHOT, MIN_ITENS_INDEXAR } from './src/lib/licitacoes-paginas.mjs';

// Data da última atualização de cada página para o <lastmod> do sitemap.
// Bing e Google usam isso para saber o que é novo/atualizado e priorizar o rastreamento.
// Artigos: updatedDate ou pubDate. Demais páginas: data do último commit do arquivo
// (o deploy faz checkout com histórico completo para isso funcionar).
const SITE = 'https://rendaonline.org';
const lastmodPorUrl = new Map();
for (const f of readdirSync('./src/content/blog')) {
  if (!f.endsWith('.md')) continue;
  const fm = readFileSync(`./src/content/blog/${f}`, 'utf8').split('---')[1] ?? '';
  const data = (fm.match(/^updatedDate:\s*(\S+)/m) ?? fm.match(/^pubDate:\s*(\S+)/m))?.[1];
  if (data) lastmodPorUrl.set(`${SITE}/${f.replace(/\.md$/, '')}/`, new Date(data).toISOString());
}
const ultimaData = [...lastmodPorUrl.values()].sort().at(-1);

function dataGit(...arquivos) {
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...arquivos], { encoding: 'utf8' }).trim();
    return d ? new Date(d).toISOString() : undefined;
  } catch {
    return undefined;
  }
}
// Reviews de plataformas: o mais recente entre o texto e o modelo da página.
for (const f of readdirSync('./src/content/plataformas')) {
  if (!f.endsWith('.md')) continue;
  const d = dataGit(`src/content/plataformas/${f}`, 'src/pages/trabalho-online/[slug].astro');
  if (d) lastmodPorUrl.set(`${SITE}/trabalho-online/${f.replace(/\.md$/, '')}/`, d);
}
// Páginas .astro fixas (ferramentas, páginas de venda, institucionais).
function varrerPaginas(dir, prefixo) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) {
      if (!ent.name.startsWith('[')) varrerPaginas(`${dir}/${ent.name}`, `${prefixo}${ent.name}/`);
      continue;
    }
    if (!ent.name.endsWith('.astro') || ent.name.startsWith('[')) continue;
    const nome = ent.name.replace(/\.astro$/, '');
    const url = nome === 'index' ? `${SITE}${prefixo}` : `${SITE}${prefixo}${nome}/`;
    const d = dataGit(`${dir}/${ent.name}`);
    if (d && !lastmodPorUrl.has(url)) lastmodPorUrl.set(url, d);
  }
}
varrerPaginas('./src/pages', '/');
// Páginas de valores prontos (salário líquido e 13º por valor): mudam com o modelo, a lista ou as tabelas.
for (const [pasta] of [['salario-liquido'], ['decimo-terceiro']]) {
  const d = dataGit(`src/pages/${pasta}/[valor].astro`, 'src/lib/calc.ts', 'src/lib/valores.mjs');
  if (!d) continue;
  for (const v of VALORES_SALARIO) lastmodPorUrl.set(`${SITE}/${pasta}/${slugValor(v)}/`, d);
}

// Páginas fixas de licitações (/licitacoes/goias/...): mudam a cada atualização da lista do dia.
// As que têm poucas licitações abertas saem com noindex, então ficam fora do sitemap.
const licitacoesSemIndex = new Set();
{
  /** @type {any} */
  let snap = { geradoEm: null, estados: {}, ramos: {} };
  try {
    snap = JSON.parse(readFileSync(ARQUIVO_SNAPSHOT, 'utf8'));
  } catch {}
  const abertas = (/** @type {any} */ g) => (g?.itens ?? []).filter((/** @type {any} */ x) => x.encerramento && Date.parse(x.encerramento + '-03:00') > Date.now()).length;
  const paginas = [
    ...ESTADOS.map((e) => [e.slug, snap.estados?.[e.uf]]),
    ...RAMOS.map((r) => [r.slug, snap.ramos?.[r.slug]]),
  ];
  for (const [slug, g] of paginas) {
    const u = `${SITE}/licitacoes/${slug}/`;
    if (abertas(g) < MIN_ITENS_INDEXAR) licitacoesSemIndex.add(u);
    // Só a data (sem hora): o lastmod muda uma vez por dia, e o IndexNow avisa no máximo uma vez por dia.
    else if (snap.geradoEm) lastmodPorUrl.set(u, new Date(new Date(snap.geradoEm).getTime() - 3 * 3600e3).toISOString().slice(0, 10));
  }
}

// https://astro.build/config
export default defineConfig({
  site: 'https://rendaonline.org',
  trailingSlash: 'always',
  // Mantém o espaço entre texto e link quando o link começa numa linha nova ("Veja<a" colava as palavras).
  compressHTML: false,
  redirects: { ...redirectsRedes, ...linksCurtos, '/quiz/': '/quiz-renda-extra/' },
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/page/') &&
        !page.includes('/materiais/') &&
        !page.includes('/quiz-renda-extra/resultado/') &&
        !page.endsWith('/links/') &&
        !page.endsWith('/busca/') &&
        !licitacoesSemIndex.has(page),
      serialize(item) {
        // Páginas que listam artigos mudam sempre que sai um artigo novo.
        const listagem = item.url === `${SITE}/` || item.url.endsWith('/blog/') || item.url.includes('/categoria/');
        const lastmod = listagem ? [lastmodPorUrl.get(item.url), ultimaData].filter(Boolean).sort().at(-1) : lastmodPorUrl.get(item.url);
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
