import type { APIRoute } from 'astro';
import { montarIndice } from '../lib/busca';
import { VALORES_SALARIO } from '../lib/valores.mjs';

// Índice da busca do site, baixado só quando alguém abre a busca (src/scripts/busca.ts).
export const GET: APIRoute = async () =>
  new Response(JSON.stringify({ v: VALORES_SALARIO, i: await montarIndice() }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
