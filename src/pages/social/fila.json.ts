// Fila lida pelo robô de postagem (.github/workflows/redes-sociais.yml).
import type { APIRoute } from 'astro';
import { SITE_URL } from '../../consts';
import { getSocialItems, kitDe, legendas, temCarrossel, validade } from '../../lib/social';

export const GET: APIRoute = async () => {
  const itens = (await getSocialItems()).filter((i) => i.fila !== false).map((i) => ({
    id: i.id,
    tipo: i.tipo,
    url: `${SITE_URL}${i.path}`,
    titulo: i.gancho,
    data: i.data,
    prioridade: i.prioridade,
    repetir: i.repetir,
    imagens: {
      instagram: `${SITE_URL}/social/${i.id}/instagram.jpg`,
      pinterest: `${SITE_URL}/social/${i.id}/pinterest.jpg`,
      og: `${SITE_URL}/social/${i.id}/og.jpg`,
    },
    legendas: legendas(i),
    ate: validade(i.id),
    carrossel: temCarrossel(i)
      ? Array.from({ length: i.slides!.length + 2 }, (_, n) => `${SITE_URL}/social/${i.id}/carrossel-${n + 1}.jpg`)
      : undefined,
    kit: kitDe(i.id),
  }));
  return new Response(JSON.stringify({ gerado: new Date().toISOString(), itens }, null, 1), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
