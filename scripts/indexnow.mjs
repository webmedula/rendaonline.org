// IndexNow: avisa Bing, Yandex, Seznam, Naver etc. das páginas novas, alteradas ou removidas.
//
//   node scripts/indexnow.mjs preparar <arquivo>   (ANTES do rsync)
//     Compara o sitemap recém-gerado (dist/sitemap.xml) com o que está no ar e grava em <arquivo>
//     as URLs novas, com <lastmod> diferente, ou que saíram do site.
//     Se não der para ler o sitemap do ar, grava todas.
//   node scripts/indexnow.mjs enviar <arquivo>     (DEPOIS do rsync)
//     Envia a lista para api.indexnow.org (repassa para todos os buscadores participantes).
//
// Mandar só o que mudou é o que o protocolo pede; reenviar tudo a cada deploy pode fazer o Bing
// ignorar os avisos.
import { readFileSync, writeFileSync } from 'node:fs';

const HOST = 'rendaonline.org';
const KEY = '59ab20ffd8884543b609c188ca5a4f59';
const [modo, arquivo] = process.argv.slice(2);

function lerSitemap(xml) {
  const mapa = new Map();
  for (const [, bloco] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = bloco.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    if (loc) mapa.set(loc, bloco.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? '');
  }
  return mapa;
}

async function sitemapNoAr() {
  for (const caminho of ['/sitemap.xml', '/sitemap-0.xml']) {
    try {
      const r = await fetch(`https://${HOST}${caminho}?t=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } });
      if (!r.ok) continue;
      const mapa = lerSitemap(await r.text());
      if (mapa.size) return mapa;
    } catch {}
  }
  return null;
}

if (modo === 'preparar') {
  const novo = lerSitemap(readFileSync('dist/sitemap.xml', 'utf8'));
  const antigo = await sitemapNoAr();
  let urls;
  if (!antigo) {
    console.log('Não consegui ler o sitemap no ar; vou avisar todas as URLs.');
    urls = [...novo.keys()];
  } else {
    const alteradas = [...novo].filter(([u, d]) => !antigo.has(u) || antigo.get(u) !== d).map(([u]) => u);
    const removidas = [...antigo.keys()].filter((u) => !novo.has(u));
    console.log(`${alteradas.length} nova(s)/alterada(s), ${removidas.length} removida(s), de ${novo.size} no sitemap.`);
    urls = [...alteradas, ...removidas];
  }
  urls.forEach((u) => console.log('  ' + u));
  writeFileSync(arquivo, urls.join('\n'));
} else if (modo === 'enviar') {
  const urls = readFileSync(arquivo, 'utf8').split('\n').filter(Boolean).slice(0, 10000);
  if (!urls.length) {
    console.log('Nada mudou; nenhum aviso enviado.');
    process.exit(0);
  }
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: ${urls.length} URL(s), HTTP ${r.status}`);
  // 200/202 = aceito. 403 = chave não encontrada; 422 = URL de outro domínio; 429 = muitos envios.
  if (![200, 202].includes(r.status)) {
    console.log(await r.text());
    console.log(`::warning::IndexNow respondeu HTTP ${r.status}`);
  }
} else {
  console.log('Uso: node scripts/indexnow.mjs preparar|enviar <arquivo>');
  process.exit(1);
}
