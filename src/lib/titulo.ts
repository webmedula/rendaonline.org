// Título da aba/buscador com no máximo ~70 caracteres (o Bing marca "Title too long" acima disso
// e o Google corta no meio). O <h1> e o og:title continuam com o título completo.
const CONECTORES = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'a', 'o', 'as', 'os', 'para', 'com', 'em', 'no', 'na', 'que', 'sem', 'por', 'um', 'uma', 'ou']);

export function tituloCurto(title: string, site: string, max = 70): string {
  if (title === site) return title;
  const full = `${title} - ${site}`;
  if (full.length <= max) return full;
  let t = title.trim();
  if (t.length <= max) return t;
  // 1) Tira um parêntese no final, tipo "(passo a passo)".
  const semParen = t.replace(/\s*\([^)]*\)\s*$/, '');
  if (semParen.length <= max) return semParen;
  t = semParen;
  // 2) Corta no último separador natural que caiba. Vírgula/"e"/"ou" só quando sobra bastante texto
  //    depois dos dois-pontos (senão fica uma lista pela metade, tipo "sites, bancos").
  let corte = -1;
  for (const m of t.matchAll(/\?|:|,| e | ou | — | - /g)) {
    const i = m.index ?? 0;
    const fim = m[0] === '?' ? i + 1 : i;
    if (fim > max || fim < 30) continue;
    if (m[0] === ',' || m[0] === ' e ' || m[0] === ' ou ') {
      const doisPontos = t.lastIndexOf(':', i);
      if (fim < 58 || (doisPontos >= 0 && i - doisPontos < 12)) continue;
    }
    corte = fim;
  }
  if (corte > 0) return t.slice(0, corte).trim();
  // 3) Último recurso: corta na palavra, sem terminar em "de", "para" etc.
  const palavras = t.slice(0, max + 1).split(' ');
  palavras.pop();
  while (palavras.length && CONECTORES.has(palavras[palavras.length - 1].toLowerCase())) palavras.pop();
  return palavras.join(' ').replace(/[,:;]$/, '');
}
