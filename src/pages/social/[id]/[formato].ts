import type { APIRoute, GetStaticPaths } from 'astro';
import { FORMATOS, getSocialItems, temCarrossel, type Formato, type SocialItem } from '../../../lib/social';
import { renderCarrossel, renderSocialImage } from '../../../lib/social-image';

export const getStaticPaths: GetStaticPaths = async () => {
  const itens = await getSocialItems();
  return itens.flatMap((item) => [
    ...(Object.keys(FORMATOS) as Formato[]).map((f) => ({ params: { id: item.id, formato: `${f}.jpg` }, props: { item, f } })),
    ...(temCarrossel(item)
      ? Array.from({ length: item.slides!.length + 2 }, (_, n) => ({
          params: { id: item.id, formato: `carrossel-${n + 1}.jpg` },
          props: { item, pagina: n + 1 },
        }))
      : []),
  ]);
};

export const GET: APIRoute = async ({ props }) => {
  const { item, f, pagina } = props as { item: SocialItem; f?: Formato; pagina?: number };
  const buf = pagina ? await renderCarrossel(item, pagina) : await renderSocialImage(item, f!);
  return new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/jpeg' } });
};
