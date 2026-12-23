// Gera o vídeo vertical (Reel) de um conteúdo a partir das imagens 1080x1350 que o site já publica.
// Com carrossel, cada página vira uma cena (gerarReelCenas). Sem ele, uma imagem só (gerarReel): fundo desfocado, cartão no centro com zoom lento e duas faixas de texto. Precisa do ffmpeg.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DURACAO = 9; // segundos
const FONTES = [
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
  '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf',
];

export function temFfmpeg() {
  return spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
}

// Texto para o drawtext: escapa o que o filtro interpreta.
const txt = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, '\u2019').replace(/:/g, '\\:').replace(/%/g, '\\%');

/**
 * @param {string} imagemUrl  URL do instagram.jpg do conteúdo
 * @param {{ topo?: string, rodape?: string }} textos
 * @returns {Promise<string>} caminho do .mp4
 */
export async function gerarReel(imagemUrl, textos = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'reel-'));
  const img = join(dir, 'cartao.jpg');
  const mp4 = join(dir, 'reel.mp4');
  const r = await fetch(imagemUrl);
  if (!r.ok) throw new Error(`não consegui baixar a imagem (${r.status})`);
  writeFileSync(img, Buffer.from(await r.arrayBuffer()));

  const fonte = FONTES.find((f) => existsSync(f));
  const topo = textos.topo ?? 'SALVE PARA CONSULTAR DEPOIS';
  const rodape = textos.rodape ?? 'Link na bio  •  rendaonline.org';
  const texto = (t, y, tam, atraso) =>
    fonte
      ? `,drawtext=fontfile='${fonte}':text='${txt(t)}':fontsize=${tam}:fontcolor=white:x=(w-text_w)/2:y=${y}` +
        `:box=1:boxcolor=0x0b3d2e@0.85:boxborderw=24:alpha='min(1,max(0,(t-${atraso})*2))'`
      : '';
  const filtro =
    `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:3,eq=brightness=-0.12[fundo];` +
    `[0:v]scale=w='trunc(1000*(1+0.06*t/${DURACAO})/2)*2':h=-2:eval=frame[cartao];` +
    `[fundo][cartao]overlay=x=(W-w)/2:y=(H-h)/2:shortest=1` +
    texto(topo, 140, 46, 0.3) +
    texto(rodape, 'h-210', 50, 1.2) +
    `,fps=30,format=yuv420p[v]`;

  const args = [
    '-y', '-loglevel', 'error',
    '-loop', '1', '-t', String(DURACAO), '-i', img,
    '-f', 'lavfi', '-t', String(DURACAO), '-i', 'anullsrc=r=44100:cl=stereo',
    '-filter_complex', filtro,
    '-map', '[v]', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '128k',
    '-t', String(DURACAO), '-movflags', '+faststart', mp4,
  ];
  const p = spawnSync('ffmpeg', args, { encoding: 'utf8' });
  if (p.status !== 0 || !existsSync(mp4) || statSync(mp4).size < 10000) {
    throw new Error(`ffmpeg falhou: ${(p.stderr || '').trim().slice(0, 300)}`);
  }
  return mp4;
}

const SEGUNDOS_POR_CENA = 3.2;

/** Reel com uma cena por página do carrossel. Recebe as URLs das imagens e devolve o caminho do .mp4. */
export async function gerarReelCenas(urls) {
  const dir = mkdtempSync(join(tmpdir(), 'reel-'));
  const mp4 = join(dir, 'reel.mp4');
  const imgs = [];
  for (const [n, u] of urls.entries()) {
    const r = await fetch(u);
    if (!r.ok) throw new Error(`não consegui baixar a imagem ${n + 1} (${r.status})`);
    const f = join(dir, `${n}.jpg`);
    writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    imgs.push(f);
  }
  const entradas = imgs.flatMap((f) => ['-loop', '1', '-framerate', '30', '-t', String(SEGUNDOS_POR_CENA), '-i', f]);
  const cenas = imgs
    .map((_, n) => `[${n}:v]scale=1080:1350,pad=1080:1920:0:285:color=0x063d2c,setsar=1,fade=t=in:d=0.25:color=0x063d2c,format=yuv420p[c${n}]`)
    .join(';');
  const total = String(imgs.length * SEGUNDOS_POR_CENA);
  const p = spawnSync('ffmpeg', [
    '-y', '-loglevel', 'error', ...entradas,
    '-f', 'lavfi', '-t', total, '-i', 'anullsrc=r=44100:cl=stereo',
    '-filter_complex', `${cenas};${imgs.map((_, n) => `[c${n}]`).join('')}concat=n=${imgs.length}:v=1:a=0[v]`,
    '-map', '[v]', '-map', `${imgs.length}:a`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-profile:v', 'high', '-r', '30',
    '-c:a', 'aac', '-b:a', '128k', '-t', total, '-movflags', '+faststart', mp4,
  ], { encoding: 'utf8' });
  if (p.status !== 0 || !existsSync(mp4) || statSync(mp4).size < 10000) {
    throw new Error(`ffmpeg falhou: ${(p.stderr || '').trim().slice(0, 300)}`);
  }
  return mp4;
}

/** Baixa um vídeo pronto (kit) e devolve o caminho local. */
export async function baixarVideo(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`não consegui baixar o vídeo (${r.status})`);
  const f = join(mkdtempSync(join(tmpdir(), 'reel-')), 'reel.mp4');
  writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  return f;
}
