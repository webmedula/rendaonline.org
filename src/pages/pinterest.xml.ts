// Feed antigo, único. Foi trocado por um feed por pasta (/pinterest/<pasta>.xml).
// Fica vazio de propósito: se continuar ligado no Pinterest, não duplica nenhum Pin.
import type { APIRoute } from 'astro';
import { pinterestRss } from '../lib/pinterest-feed';

export const GET: APIRoute = () => pinterestRss([], 'Renda Online (feed desativado)', 'Use os feeds em /pinterest/<pasta>.xml');
