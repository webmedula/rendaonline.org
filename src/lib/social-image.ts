// Gera as imagens dos posts (JPEG) no build, com satori (layout → SVG) e sharp (SVG → JPEG).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { FORMATOS, type Formato, type Slide, type SocialItem } from './social';

const root = process.cwd();
const fonte = (peso: number) =>
  readFileSync(join(root, `node_modules/@fontsource/montserrat/files/montserrat-latin-${peso}-normal.woff`));
const FONTES = [
  { name: 'Montserrat', data: fonte(600), weight: 600 as const, style: 'normal' as const },
  { name: 'Montserrat', data: fonte(800), weight: 800 as const, style: 'normal' as const },
];
const LOGO = `data:image/png;base64,${readFileSync(join(root, 'public/logo-branco.png')).toString('base64')}`;

const VERDE = '#0a664a';
const VERDE_ESCURO = '#063d2c';
const VERDE_CLARO = '#3ccf96';
const TEXTO_CLARO = '#d4f3e5';

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

function cortar(s: string, max: number) {
  if (s.length <= max) return s;
  const c = s.slice(0, max);
  return c.slice(0, c.lastIndexOf(' ')).replace(/[,.;:\s]+$/, '') + '…';
}

function tamanhoTitulo(titulo: string, f: Formato) {
  const n = titulo.length;
  const base = f === 'og' ? [72, 64, 56, 48] : f === 'pinterest' ? [100, 88, 76, 66] : [100, 86, 74, 64];
  if (n <= 28) return base[0];
  if (n <= 45) return base[1];
  if (n <= 65) return base[2];
  return base[3];
}

function layout(i: SocialItem, f: Formato): Node {
  const { width, height } = FORMATOS[f];
  const og = f === 'og';
  const pad = og ? 64 : 84;
  const titulo = cortar(i.titulo, og ? 80 : 95);
  const inner = width - pad * 2;
  const sub = cortar(i.subtitulo, og ? 110 : f === 'pinterest' ? 170 : 140);

  const selo = h(
    'div',
    {
      display: 'flex',
      alignSelf: 'flex-start',
      background: 'rgba(255,255,255,0.14)',
      border: '2px solid rgba(255,255,255,0.35)',
      color: '#fff',
      fontSize: og ? 24 : 30,
      fontWeight: 800,
      letterSpacing: 2,
      textTransform: 'uppercase',
      padding: og ? '10px 22px' : '14px 28px',
      borderRadius: 999,
    },
    i.selo
  );

  const tituloEl = h(
    'div',
    { display: 'flex', width: inner, color: '#fff', fontSize: tamanhoTitulo(titulo, f), fontWeight: 800, lineHeight: 1.08, letterSpacing: -1 },
    titulo
  );
  const subEl = sub
    ? h('div', { display: 'flex', width: inner, color: TEXTO_CLARO, fontSize: og ? 30 : 40, fontWeight: 600, lineHeight: 1.3, marginTop: og ? 18 : 36 }, sub)
    : null;

  const botao = h(
    'div',
    {
      display: 'flex',
      alignSelf: 'flex-start',
      background: VERDE_CLARO,
      color: '#0b2a1f',
      fontSize: og ? 26 : 38,
      fontWeight: 800,
      padding: og ? '14px 28px' : '22px 40px',
      borderRadius: 16,
    },
    `${i.cta} »`
  );

  const rodape = h(
    'div',
    { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: inner },
    [
      h('img', { width: og ? 200 : 260, height: og ? 63 : 82 }, undefined, { src: LOGO }),
      h('div', { display: 'flex', color: TEXTO_CLARO, fontSize: og ? 24 : 32, fontWeight: 600 }, '@rendaonlineorg'),
    ]
  );

  const decor = [
    h('div', { position: 'absolute', top: -height * 0.18, right: -width * 0.28, width: width * 0.8, height: width * 0.8, borderRadius: 9999, background: 'rgba(60,207,150,0.13)' }),
    h('div', { position: 'absolute', bottom: -width * 0.25, left: -width * 0.2, width: width * 0.6, height: width * 0.6, borderRadius: 9999, background: 'rgba(0,0,0,0.12)' }),
  ];

  return h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      // o satori soma o padding à largura (content-box), então desconta aqui
      width: width - pad * 2,
      height: height - pad * 2,
      padding: pad,
      backgroundImage: `linear-gradient(160deg, ${VERDE} 0%, ${VERDE_ESCURO} 100%)`,
      fontFamily: 'Montserrat',
      position: 'relative',
    },
    [
      ...decor,
      selo,
      h('div', { display: 'flex', flexDirection: 'column', width: inner }, [tituloEl, subEl].filter(Boolean)),
      h('div', { display: 'flex', flexDirection: 'column', width: inner, gap: og ? 28 : 56 }, og ? [rodape] : [botao, rodape]),
    ]
  );
}

const LOGO_VERDE = `data:image/png;base64,${readFileSync(join(root, 'public/logo.png')).toString('base64')}`;

/** Página do carrossel: 1 = capa, do meio = conteúdo, última = chamada. */
function layoutCarrossel(i: SocialItem, n: number): Node {
  const { width, height } = FORMATOS.instagram;
  const slides = i.slides ?? [];
  const total = slides.length + 2;
  const pad = 84;
  const inner = width - pad * 2;
  const escuro = n === 1 || n === total;
  const s: Slide = escuro ? { titulo: '' } : slides[n - 2];
  const topo = h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: inner }, [
    h('img', { width: 260, height: 82 }, undefined, { src: escuro ? LOGO : LOGO_VERDE }),
    h('div', { display: 'flex', fontSize: 32, fontWeight: 600, color: escuro ? TEXTO_CLARO : '#5c7a6e' }, `${n}/${total}`),
  ]);
  const rodape = (t: string) =>
    h('div', { display: 'flex', width: inner, fontSize: 34, fontWeight: 800, color: escuro ? VERDE_CLARO : VERDE }, t);

  let meio: Node[];
  if (escuro) {
    const titulo = n === 1 ? cortar(i.titulo, 95) : 'Quer ver tudo com calma?';
    const sub = n === 1 ? cortar(i.subtitulo, 140) : `${i.cta}: link na bio do @rendaonlineorg. É grátis.`;
    meio = [
      h('div', { display: 'flex', width: inner, color: '#fff', fontSize: tamanhoTitulo(titulo, 'instagram'), fontWeight: 800, lineHeight: 1.08, letterSpacing: -1 }, titulo),
      h('div', { display: 'flex', width: inner, color: TEXTO_CLARO, fontSize: 42, fontWeight: 600, lineHeight: 1.35, marginTop: 36 }, sub),
    ];
  } else {
    const item = (t: string) =>
      h('div', { display: 'flex', width: inner, marginTop: 30 }, [
        h('div', { display: 'flex', width: 20, height: 20, marginTop: 18, borderRadius: 6, background: VERDE_CLARO }),
        h('div', { display: 'flex', width: inner - 52, marginLeft: 32, fontSize: 42, fontWeight: 600, lineHeight: 1.3, color: '#12352a' }, t),
      ]);
    const texto = s.texto ? cortar(s.texto, 330) : '';
    meio = [
      h('div', { display: 'flex', width: inner, color: VERDE_ESCURO, fontSize: s.titulo.length > 42 ? 62 : 76, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1 }, s.titulo),
      ...(s.itens
        ? [h('div', { display: 'flex', flexDirection: 'column', width: inner, marginTop: 14 }, s.itens.map(item))]
        : [h('div', { display: 'flex', width: inner, marginTop: 40, fontSize: texto.length > 200 ? 44 : 50, fontWeight: 600, lineHeight: 1.42, color: '#12352a' }, texto)]),
    ];
  }
  return h(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: inner,
      height: height - pad * 2,
      padding: pad,
      backgroundImage: escuro ? `linear-gradient(160deg, ${VERDE} 0%, ${VERDE_ESCURO} 100%)` : 'linear-gradient(200deg, #d9f5e8 0%, #faf7f0 40%)',
      fontFamily: 'Montserrat',
    },
    [
      topo,
      h('div', { display: 'flex', flexDirection: 'column', width: inner }, meio),
      rodape(n === 1 ? 'Arraste para o lado »' : n === total ? 'Salve e mande para quem precisa' : '@rendaonlineorg'),
    ]
  );
}

export async function renderCarrossel(i: SocialItem, n: number): Promise<Buffer> {
  const { width, height } = FORMATOS.instagram;
  const svg = await satori(layoutCarrossel(i, n) as any, { width, height, fonts: FONTES });
  return sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}

const memo = new Map<string, Promise<Buffer>>();

export function renderSocialImage(i: SocialItem, f: Formato): Promise<Buffer> {
  const key = `${i.id}/${f}`;
  let p = memo.get(key);
  if (!p) {
    p = (async () => {
      const { width, height } = FORMATOS[f];
      const svg = await satori(layout(i, f) as any, { width, height, fonts: FONTES });
      return sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
    })();
    memo.set(key, p);
  }
  return p;
}
