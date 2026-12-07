// Gera as imagens de compartilhamento (1200x630) de cada quiz em public/og/.
// Rodar: npx tsx scripts/gerar-og.ts
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { QUIZZES } from '../src/data/quizzes';
import { categoriaPorSlug } from '../src/data/categorias';
import { TESTES } from '../src/data/testes';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function quebrar(texto: string, max: number) {
  const linhas: string[] = [];
  let atual = '';
  for (const p of texto.split(' ')) {
    if ((atual + ' ' + p).trim().length > max) { linhas.push(atual.trim()); atual = p; }
    else atual += ' ' + p;
  }
  if (atual.trim()) linhas.push(atual.trim());
  return linhas;
}

function svg(titulo: string, etiqueta: string, rodape: string) {
  const linhas = quebrar(titulo, 26).slice(0, 4);
  const tam = linhas.length > 3 ? 62 : 70;
  const y0 = 330 - ((linhas.length - 1) * tam * 1.15) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#074a36"/><stop offset="1" stop-color="#0d8a63"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1060" cy="120" r="210" fill="#ffffff" opacity="0.06"/>
  <circle cx="1120" cy="560" r="140" fill="#ffffff" opacity="0.05"/>
  <text x="1015" y="420" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="380" fill="#ffffff" opacity="0.10">?</text>
  <rect x="80" y="70" rx="24" ry="24" width="${etiqueta.length * 19 + 48}" height="52" fill="#f2b631"/>
  <text x="104" y="106" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="28" fill="#17201b">${esc(etiqueta)}</text>
  ${linhas.map((l, i) => `<text x="80" y="${y0 + i * tam * 1.15}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="${tam}" fill="#ffffff">${esc(l)}</text>`).join('\n  ')}
  <text x="80" y="560" font-family="DejaVu Sans, Arial, sans-serif" font-weight="600" font-size="30" fill="#d7f5e8">${esc(rodape)}</text>
</svg>`;
}

mkdirSync('public/og', { recursive: true });
for (const q of QUIZZES) {
  const cat = categoriaPorSlug(q.categoria)!;
  await sharp(Buffer.from(svg(q.curto, `QUIZ · ${cat.nome.toUpperCase()}`, `${q.perguntas.length} perguntas com explicação · quiz.rendaonline.org`)))
    .png({ compressionLevel: 9 })
    .toFile(`public/og/${q.slug}.png`);
}
for (const t of TESTES) {
  await sharp(Buffer.from(svg(t.curto, `TESTE · ${t.publico.toUpperCase()}`, `${t.perguntas.length} perguntas · resultado na hora · quiz.rendaonline.org`)))
    .png({ compressionLevel: 9 })
    .toFile(`public/og/teste-${t.slug}.png`);
}
await sharp(Buffer.from(svg('Teste seus conhecimentos e aprenda jogando', 'QUIZ RENDA ONLINE', `${QUIZZES.length} quizzes grátis · quiz.rendaonline.org`)))
  .png({ compressionLevel: 9 })
  .toFile('public/og/padrao.png');
console.log('ok', QUIZZES.length + 1, 'imagens');
