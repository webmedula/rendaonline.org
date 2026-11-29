// Um feed por pasta do Pinterest: /pinterest/calculadoras.xml, /pinterest/trabalho.xml etc.
import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE_TITLE } from '../../consts';
import { getSocialItems, quadroDe, QUADROS, type Quadro } from '../../lib/social';
import { pinterestRss } from '../../lib/pinterest-feed';

export const getStaticPaths: GetStaticPaths = () => Object.keys(QUADROS).map((quadro) => ({ params: { quadro } }));

export const GET: APIRoute = async ({ params }) => {
  const q = params.quadro as Quadro;
  const itens = (await getSocialItems()).filter((i) => i.fila !== false && quadroDe(i) === q);
  return pinterestRss(itens, `${SITE_TITLE}: ${QUADROS[q]}`, QUADROS[q]);
};
