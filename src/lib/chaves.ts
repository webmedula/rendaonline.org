// Gerador de chaves, senhas e UUIDs. Tudo roda no navegador com crypto.getRandomValues:
// nada é enviado para servidor e nada é guardado. Funções puras para poder testar no Node.

const rng: Crypto = globalThis.crypto;

export function bytes(n: number): Uint8Array {
  const b = new Uint8Array(n);
  // getRandomValues aceita no máximo 65.536 bytes por chamada
  for (let i = 0; i < n; i += 65536) rng.getRandomValues(b.subarray(i, Math.min(n, i + 65536)));
  return b;
}

/** Inteiro aleatório em [0, max) sem viés (descarta valores fora do múltiplo). */
export function randInt(max: number): number {
  if (max < 1 || max > 2 ** 32) throw new Error('max inválido');
  const lim = Math.floor(2 ** 32 / max) * max;
  const u = new Uint32Array(1);
  for (;;) {
    rng.getRandomValues(u);
    if (u[0] < lim) return u[0] % max;
  }
}

export function randomString(len: number, alphabet: string): string {
  const a = [...new Set(alphabet)];
  if (a.length < 2) throw new Error('Use pelo menos 2 caracteres diferentes.');
  let s = '';
  for (let i = 0; i < len; i++) s += a[randInt(a.length)];
  return s;
}

export const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export function base64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
}
export const base64url = (b: Uint8Array) => base64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const ALFA = {
  minusculas: 'abcdefghijklmnopqrstuvwxyz',
  maiusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numeros: '0123456789',
  simbolos: '!@#$%&*()-_=+[]{};:,.?/',
};
export const BASE62 = ALFA.maiusculas + ALFA.minusculas + ALFA.numeros;
const AMBIGUOS = 'O0oIl1|';

// ---------- Chave aleatória ----------
export type FormatoChave = 'hex' | 'base64' | 'base64url' | 'base62' | 'minusculas' | 'numeros' | 'custom';
export const FORMATOS_BYTES: FormatoChave[] = ['hex', 'base64', 'base64url'];

/** Formatos hex/base64 recebem o tamanho em bytes; os demais, em caracteres. */
export function chave(formato: FormatoChave, tamanho: number, custom = ''): { valor: string; bits: number } {
  if (FORMATOS_BYTES.includes(formato)) {
    const b = bytes(tamanho);
    const valor = formato === 'hex' ? hex(b) : formato === 'base64' ? base64(b) : base64url(b);
    return { valor, bits: tamanho * 8 };
  }
  const alfabeto =
    formato === 'base62' ? BASE62 : formato === 'minusculas' ? ALFA.minusculas + ALFA.numeros : formato === 'numeros' ? ALFA.numeros : custom;
  const n = new Set(alfabeto).size;
  return { valor: randomString(tamanho, alfabeto), bits: Math.floor(tamanho * Math.log2(Math.max(n, 1))) };
}

// ---------- Senha forte ----------
export interface OpcoesSenha {
  tamanho: number;
  minusculas: boolean;
  maiusculas: boolean;
  numeros: boolean;
  simbolos: boolean;
  semAmbiguos: boolean;
}

export function senha(o: OpcoesSenha): { valor: string; bits: number } {
  const limpa = (s: string) => (o.semAmbiguos ? [...s].filter((c) => !AMBIGUOS.includes(c)).join('') : s);
  const grupos = (['minusculas', 'maiusculas', 'numeros', 'simbolos'] as const).filter((k) => o[k]).map((k) => limpa(ALFA[k]));
  if (!grupos.length) throw new Error('Marque pelo menos um tipo de caractere.');
  if (o.tamanho < grupos.length) throw new Error(`Use pelo menos ${grupos.length} caracteres.`);
  const todos = grupos.join('');
  // Um de cada tipo marcado, o resto de qualquer tipo, depois embaralha (Fisher-Yates)
  const c = grupos.map((g) => g[randInt(g.length)]);
  while (c.length < o.tamanho) c.push(todos[randInt(todos.length)]);
  for (let i = c.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [c[i], c[j]] = [c[j], c[i]];
  }
  return { valor: c.join(''), bits: Math.floor(o.tamanho * Math.log2(todos.length)) };
}

export function forca(bits: number): { nivel: string; cls: string } {
  if (bits < 50) return { nivel: 'Fraca', cls: 'fraca' };
  if (bits < 72) return { nivel: 'Razoável', cls: 'media' };
  if (bits < 100) return { nivel: 'Forte', cls: 'forte' };
  return { nivel: 'Muito forte', cls: 'muito-forte' };
}

// ---------- UUID ----------
function fmtUuid(b: Uint8Array): string {
  const h = hex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function uuidv4(): string {
  const b = bytes(16);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return fmtUuid(b);
}

// UUID v7 (RFC 9562): 48 bits de timestamp em ms + 12 bits de contador (método 1, mantém a ordem
// mesmo gerando vários no mesmo milissegundo) + 62 bits aleatórios.
let ultimoMs = -1;
let contador = 0;
export function uuidv7(agora = Date.now()): string {
  let ms = agora;
  if (ms <= ultimoMs) {
    ms = ultimoMs;
    contador++;
    if (contador > 0xfff) {
      ms++;
      contador = randInt(0x800);
    }
  } else contador = randInt(0x800);
  ultimoMs = ms;
  const b = bytes(16);
  for (let i = 5; i >= 0; i--) {
    b[i] = ms % 256;
    ms = Math.floor(ms / 256);
  }
  b[6] = 0x70 | (contador >> 8);
  b[7] = contador & 0xff;
  b[8] = (b[8] & 0x3f) | 0x80;
  return fmtUuid(b);
}

/** Data embutida num UUID v7 (para mostrar ao usuário). */
export function dataUuidv7(u: string): Date {
  return new Date(parseInt(u.replace(/-/g, '').slice(0, 12), 16));
}

// ---------- Chaves prontas para sistemas (.env) ----------
const DJANGO = 'abcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*(-_=+)';
const WP = BASE62 + '!@#$%^&*()-_[]{}<>~+=,.;:/?|';
const WP_CHAVES = ['AUTH_KEY', 'SECURE_AUTH_KEY', 'LOGGED_IN_KEY', 'NONCE_KEY', 'AUTH_SALT', 'SECURE_AUTH_SALT', 'LOGGED_IN_SALT', 'NONCE_SALT'];

export interface Preset {
  id: string;
  nome: string;
  /** Variável de ambiente / arquivo onde vai. */
  onde: string;
  /** Comando equivalente no terminal, para quem prefere gerar no servidor. */
  cmd: string;
  nota: string;
  /** Aceita escolher bits e formato (só JWT). */
  jwt?: boolean;
  gerar: (o: { bits: number; formato: 'hex' | 'base64' | 'base64url' }) => string;
}

export const PRESETS: Preset[] = [
  {
    id: 'laravel',
    nome: 'Laravel APP_KEY',
    onde: '.env do Laravel',
    cmd: 'php artisan key:generate --show',
    nota: '32 bytes aleatórios em base64, o formato que o Laravel espera para a cifra AES-256-CBC.',
    gerar: () => `APP_KEY=base64:${base64(bytes(32))}`,
  },
  {
    id: 'jwt',
    nome: 'JWT secret',
    onde: '.env da API (HS256, HS384 ou HS512)',
    cmd: 'openssl rand -base64 64',
    nota: 'Use no mínimo 256 bits para HS256, 384 para HS384 e 512 para HS512. Com menos que isso, a assinatura fica mais fácil de quebrar por força bruta.',
    jwt: true,
    gerar: ({ bits, formato }) => {
      const b = bytes(bits / 8);
      return `JWT_SECRET=${formato === 'hex' ? hex(b) : formato === 'base64' ? base64(b) : base64url(b)}`;
    },
  },
  {
    id: 'wordpress',
    nome: 'WordPress salts (wp-config.php)',
    onde: 'wp-config.php, no lugar das 8 linhas define',
    cmd: 'curl -s https://api.wordpress.org/secret-key/1.1/salt/',
    nota: 'Trocar as chaves desconecta todos os usuários logados, o que é bom depois de uma invasão. Os caracteres escolhidos não incluem aspas nem barra invertida, então a linha funciona colada direto no PHP.',
    gerar: () => WP_CHAVES.map((k) => `define( '${k}',${' '.repeat(17 - k.length)}'${randomString(64, WP)}' );`).join('\n'),
  },
  {
    id: 'rails',
    nome: 'SECRET_KEY_BASE (Rails, Chatwoot)',
    onde: '.env do Chatwoot ou de apps Ruby on Rails',
    cmd: 'openssl rand -hex 64',
    nota: '128 caracteres hexadecimais, o mesmo que o comando rails secret gera. É a chave que o Chatwoot pede na instalação.',
    gerar: () => `SECRET_KEY_BASE=${hex(bytes(64))}`,
  },
  {
    id: 'evolution',
    nome: 'Evolution API key',
    onde: '.env da Evolution API',
    cmd: 'openssl rand -hex 16 | tr a-f A-F',
    nota: 'Chave global que protege o painel e a API. Quem tiver essa chave controla todas as instâncias de WhatsApp, então não use a do exemplo da documentação.',
    gerar: () => `AUTHENTICATION_API_KEY=${hex(bytes(16)).toUpperCase()}`,
  },
  {
    id: 'n8n',
    nome: 'n8n encryption key',
    onde: '.env ou docker-compose do n8n',
    cmd: 'openssl rand -base64 32',
    nota: 'Criptografa as credenciais salvas no n8n. Guarde uma cópia: se perder essa chave, as credenciais salvas não abrem mais, inclusive num backup restaurado.',
    gerar: () => `N8N_ENCRYPTION_KEY=${base64url(bytes(32))}`,
  },
  {
    id: 'nextauth',
    nome: 'Auth.js / NextAuth secret',
    onde: '.env do Next.js',
    cmd: 'npx auth secret',
    nota: 'Auth.js v5 lê AUTH_SECRET; o NextAuth v4 lê NEXTAUTH_SECRET. O valor é o mesmo tipo: 32 bytes em base64.',
    gerar: () => {
      const v = base64(bytes(32));
      return `AUTH_SECRET=${v}\nNEXTAUTH_SECRET=${v}`;
    },
  },
  {
    id: 'django',
    nome: 'Django SECRET_KEY',
    onde: 'settings.py ou .env do Django',
    cmd: "python -c 'from django.core.management.utils import get_random_secret_key as g; print(g())'",
    nota: '50 caracteres no mesmo alfabeto que a função get_random_secret_key do próprio Django usa.',
    gerar: () => `SECRET_KEY='${randomString(50, DJANGO)}'`,
  },
  {
    id: 'token',
    nome: 'Token de API / webhook',
    onde: 'chave de API, token de webhook ou de integração',
    cmd: 'openssl rand -hex 24',
    nota: 'Token de 40 caracteres (cerca de 238 bits) só com letras e números, sem caracteres que quebram URL ou cabeçalho. Guarde no banco só o hash dele, nunca o token puro.',
    gerar: () => `API_TOKEN=${randomString(40, BASE62)}`,
  },
];

// ---------- htpasswd: APR1-MD5 (formato $apr1$ do Apache) ----------
// MD5 não é seguro para senhas; fica só como opção de compatibilidade com servidores antigos.
function md5(data: Uint8Array): Uint8Array {
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0;
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const len = data.length;
  const n = (((len + 8) >> 6) + 1) * 64;
  const m = new Uint8Array(n);
  m.set(data);
  m[len] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(n - 8, (len * 8) >>> 0, true);
  dv.setUint32(n - 4, Math.floor(len / 2 ** 29), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let off = 0; off < n; off += 64) {
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f: number, g: number;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const s = S[(i >> 4) * 4 + (i % 4)];
      const t = (a + f + K[i] + dv.getUint32(off + g * 4, true)) >>> 0;
      a = d; d = c; c = b;
      b = (b + ((t << s) | (t >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
  }
  const out = new Uint8Array(16);
  const ov = new DataView(out.buffer);
  [a0, b0, c0, d0].forEach((v, i) => ov.setUint32(i * 4, v, true));
  return out;
}

const ITOA64 = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const enc = (s: string) => new TextEncoder().encode(s);
const cat = (...p: Uint8Array[]) => {
  const r = new Uint8Array(p.reduce((t, x) => t + x.length, 0));
  let o = 0;
  for (const x of p) { r.set(x, o); o += x.length; }
  return r;
};

export function apr1(pw: string, salt = randomString(8, ITOA64)): string {
  const P = enc(pw), Sa = enc(salt), magic = enc('$apr1$');
  let fin = md5(cat(P, Sa, P));
  const parts: Uint8Array[] = [P, magic, Sa];
  for (let pl = P.length; pl > 0; pl -= 16) parts.push(fin.subarray(0, Math.min(16, pl)));
  for (let i = P.length; i; i >>= 1) parts.push(i & 1 ? new Uint8Array(1) : P.subarray(0, 1));
  fin = md5(cat(...parts));
  for (let i = 0; i < 1000; i++) {
    const q: Uint8Array[] = [];
    q.push(i & 1 ? P : fin);
    if (i % 3) q.push(Sa);
    if (i % 7) q.push(P);
    q.push(i & 1 ? fin : P);
    fin = md5(cat(...q));
  }
  const to64 = (v: number, n: number) => {
    let s = '';
    while (n-- > 0) { s += ITOA64[v & 0x3f]; v >>= 6; }
    return s;
  };
  let h = '';
  for (const [x, y, z] of [[0, 6, 12], [1, 7, 13], [2, 8, 14], [3, 9, 15], [4, 10, 5]]) h += to64((fin[x] << 16) | (fin[y] << 8) | fin[z], 4);
  h += to64(fin[11], 2);
  return `$apr1$${salt}$${h}`;
}
