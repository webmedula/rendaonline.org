// Monta o RSS que o Pinterest lê (Configurações → Importar conteúdo → Publicar automaticamente).
import { SITE_URL, SITE_TITLE } from '../consts';
import { linkComUtm, type SocialItem } from './social';
import { renderSocialImage } from './social-image';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function pinterestRss(itens: SocialItem[], titulo: string, descricao: string) {
  const xml: string[] = [];
  for (const i of itens.slice().sort((a, b) => b.data.localeCompare(a.data))) {
    const img = `${SITE_URL}/social/${i.id}/pinterest.jpg`;
    const tamanho = (await renderSocialImage(i, 'pinterest')).length;
    const t = i.tipo === 'artigo' && i.gancho.length <= 100 ? i.gancho : i.titulo;
    const desc = `${i.texto} ${i.hashtags.slice(0, 5).join(' ')}`.slice(0, 500);
    xml.push(`<item>
<title>${esc(t.slice(0, 100))}</title>
<link>${esc(linkComUtm(i.path, 'pinterest'))}</link>
<guid isPermaLink="false">${esc(i.id)}</guid>
<description>${esc(desc)}</description>
<pubDate>${new Date(i.data).toUTCString()}</pubDate>
<enclosure url="${img}" length="${tamanho}" type="image/jpeg"/>
<media:content url="${img}" type="image/jpeg" medium="image" width="1000" height="1500"/>
</item>`);
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>${esc(titulo)}</title>
<link>${SITE_URL}/</link>
<description>${esc(descricao)}</description>
<language>pt-BR</language>
${xml.join('\n')}
</channel>
</rss>`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}

export const SITE_FEED_TITLE = SITE_TITLE;
