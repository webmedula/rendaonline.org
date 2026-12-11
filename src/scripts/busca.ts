// Busca do site: campo no topo (todas as páginas) e página /busca/.
// O índice (/busca.json, gerado em src/lib/busca.ts) só é baixado quando a pessoa abre a busca ou passa o mouse na lupa.
// Ferramentas e serviços aparecem antes dos artigos; sinônimos ficam no índice.

type Grupo = 'f' | 's' | 'p' | 'r' | 'a' | 'l';
interface Item { t: string; u: string; d: string; k: string; g: Grupo }
interface Prep extends Item { T: string[]; K: string[]; D: string[]; tn: string }

const NOME_GRUPO: Record<Grupo, string> = { f: 'Ferramenta grátis', s: 'Serviço', p: 'Página', r: 'Review', a: 'Artigo', l: 'Licitações' };
const BONUS: Record<Grupo, number> = { f: 14, s: 11, p: 7, r: 4, a: 0, l: -3 };
const PARADAS = new Set('a o e de da do das dos para pra com em no na nos nas os as um uma que como qual meu minha se por sobre ao'.split(' '));

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const palavras = (s: string) => norm(s).match(/[a-z0-9]+/g) ?? [];

let indice: Prep[] | null = null;
let valores: number[] = [];
let carregando: Promise<void> | null = null;

function carregar() {
  carregando ??= fetch('/busca.json')
    .then((r) => r.json())
    .then((j: { v: number[]; i: Item[] }) => {
      valores = j.v;
      indice = j.i.map((x) => ({ ...x, T: palavras(x.t), K: x.k.split(' ').filter(Boolean), D: palavras(x.d), tn: norm(x.t) }));
    })
    .catch(() => { carregando = null; });
  return carregando;
}

function pontoToken(x: Prep, tk: string): number {
  // Começo de palavra vale mais que pedaço no meio; título vale mais que sinônimo, que vale mais que resumo.
  let p = 0;
  for (const w of x.T) if (w === tk) { p = Math.max(p, 16); break; } else if (w.startsWith(tk)) p = Math.max(p, 12);
  if (p < 9) for (const w of x.K) if (w === tk) { p = Math.max(p, 10); break; } else if (w.startsWith(tk)) p = Math.max(p, 8);
  if (p < 4) for (const w of x.D) if (w.startsWith(tk)) { p = 4; break; }
  if (!p && tk.length >= 4 && (x.tn.includes(tk) || x.k.includes(tk))) p = 2;
  return p;
}

interface Resultado { t: string; u: string; d: string; g: string }

/** Atalho para a tabela de salário/13º pelo valor digitado ("salario 3000", "13 de 2.500"). */
function atalhoValor(q: string): Resultado | null {
  const m = norm(q).match(/(\d{1,3}(?:\.\d{3})+|\d{4,6})(?:,\d+)?/);
  if (!m || !valores.length) return null;
  const v = Number(m[1].replace(/\./g, ''));
  if (v < 1000) return null;
  const perto = valores.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  const reais = perto.toLocaleString('pt-BR');
  const decimo = /\b(13|13o|decimo|terceiro)\b/.test(norm(q));
  return decimo
    ? { t: `13º de um salário de R$ ${reais}`, u: `/decimo-terceiro/${perto}-reais/`, d: '1ª e 2ª parcela com INSS e IR já descontados.', g: 'Tabela pronta' }
    : { t: `Salário líquido de R$ ${reais}`, u: `/salario-liquido/${perto}-reais/`, d: 'Quanto sobra depois do INSS e do Imposto de Renda.', g: 'Tabela pronta' };
}

function buscar(q: string, limite = 8): Resultado[] {
  if (!indice) return [];
  const tokens = palavras(q).filter((t) => !PARADAS.has(t) && !/^\d{4,}$/.test(t));
  const extra = atalhoValor(q);
  if (!tokens.length) return extra ? [extra] : [];
  const qn = tokens.join(' ');
  const pontuar = (exigirTodos: boolean) =>
    indice!
      .map((x) => {
        let s = 0, achou = 0;
        for (const tk of tokens) { const p = pontoToken(x, tk); if (p) achou++; s += p; }
        if (!achou || (exigirTodos && achou < tokens.length) || (!exigirTodos && achou < Math.ceil(tokens.length / 2))) return null;
        if (tokens.length > 1 && x.tn.includes(qn)) s += 10;
        return { x, s: s + BONUS[x.g] * (achou / tokens.length) };
      })
      .filter((r): r is { x: Prep; s: number } => r !== null)
      .sort((a, b) => b.s - a.s);
  let r = pontuar(true);
  if (!r.length) r = pontuar(false);
  const lista: Resultado[] = r.slice(0, limite).map(({ x }) => ({ t: x.t, u: x.u, d: x.d, g: NOME_GRUPO[x.g] }));
  if (extra) lista.unshift(extra);
  return lista.slice(0, limite);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function realcar(texto: string, q: string) {
  const tks = palavras(q).filter((t) => t.length > 1 && !PARADAS.has(t));
  if (!tks.length) return esc(texto);
  // Marca o começo das palavras que batem com o que foi digitado, ignorando acentos.
  const base = norm(texto);
  let out = '', i = 0;
  const re = /[a-z0-9]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(base))) {
    const tk = tks.find((t) => m![0].startsWith(t));
    if (!tk) continue;
    out += esc(texto.slice(i, m.index)) + '<mark>' + esc(texto.slice(m.index, m.index + tk.length)) + '</mark>';
    i = m.index + tk.length;
  }
  return out + esc(texto.slice(i));
}

function itemHtml(r: Resultado, q: string, id: string) {
  const ext = /^https?:/.test(r.u) ? ' target="_blank" rel="noopener"' : '';
  return `<li role="option" id="${id}" aria-selected="false"><a href="${esc(r.u)}"${ext}><span class="busca-tipo">${esc(r.g)}</span><strong>${realcar(r.t, q)}</strong><small>${esc(r.d)}</small></a></li>`;
}

const vazioHtml = (q: string) =>
  `<li class="busca-vazio">Nada encontrado para <strong>“${esc(q)}”</strong>. Tente outra palavra, veja <a href="/ferramentas/">todas as ferramentas</a> ou <a href="/servicos/">os serviços</a>.</li>`;

/** Liga um campo de busca a uma lista de resultados, com navegação por setas (padrão combobox). */
function ligar(input: HTMLInputElement, lista: HTMLElement, opts: { limite: number; sugestoes?: HTMLElement; aoMudar?: (q: string) => void }) {
  let ativo = -1;
  const opcoes = () => [...lista.querySelectorAll<HTMLElement>('[role="option"]')];
  const marcar = (n: number) => {
    const os = opcoes();
    os.forEach((o, i) => o.setAttribute('aria-selected', String(i === n)));
    ativo = n;
    if (n >= 0 && os[n]) { input.setAttribute('aria-activedescendant', os[n].id); os[n].scrollIntoView({ block: 'nearest' }); }
    else input.removeAttribute('aria-activedescendant');
  };
  const render = () => {
    const q = input.value.trim();
    opts.aoMudar?.(q);
    if (opts.sugestoes) opts.sugestoes.hidden = !!q;
    if (!q) { lista.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); marcar(-1); return; }
    if (!indice) { lista.innerHTML = '<li class="busca-vazio">Carregando…</li>'; carregar().then(render); return; }
    const rs = buscar(q, opts.limite);
    lista.innerHTML = rs.length ? rs.map((r, i) => itemHtml(r, q, `${lista.id}-${i}`)).join('') : vazioHtml(q);
    input.setAttribute('aria-expanded', String(rs.length > 0));
    marcar(-1);
  };
  input.addEventListener('input', render);
  input.addEventListener('focus', () => carregar());
  input.addEventListener('keydown', (e) => {
    const n = opcoes().length;
    if (e.key === 'ArrowDown' && n) { e.preventDefault(); marcar((ativo + 1) % n); }
    else if (e.key === 'ArrowUp' && n) { e.preventDefault(); marcar(ativo <= 0 ? n - 1 : ativo - 1); }
    else if (e.key === 'Enter') {
      // Enter abre o resultado escolhido com as setas, ou o primeiro; sem resultados, segue para /busca/.
      const alvo = opcoes()[ativo >= 0 ? ativo : 0]?.querySelector('a');
      if (alvo) { e.preventDefault(); alvo.click(); }
    }
  });
  return render;
}

// ---------- Campo no topo ----------
function iniciarTopo() {
  const header = document.querySelector<HTMLElement>('.site-header');
  const botao = document.querySelector<HTMLAnchorElement>('.busca-toggle');
  const painel = document.getElementById('busca-painel');
  const input = document.getElementById('busca-topo') as HTMLInputElement | null;
  const lista = document.getElementById('busca-topo-lista');
  if (!header || !botao || !painel || !input || !lista) return;

  ligar(input, lista, { limite: 8, sugestoes: painel.querySelector<HTMLElement>('.busca-sugestoes') ?? undefined });

  const abrir = (sim: boolean) => {
    painel.hidden = !sim;
    header.classList.toggle('busca-aberta', sim);
    botao.setAttribute('aria-expanded', String(sim));
    if (sim) {
      header.classList.remove('menu-open');
      header.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
      carregar();
      input.focus();
      input.select();
    }
  };
  botao.addEventListener('pointerenter', () => carregar(), { once: true });
  botao.addEventListener('click', (e) => { e.preventDefault(); abrir(painel.hidden); });
  painel.querySelector('.busca-fechar')?.addEventListener('click', () => { abrir(false); botao.focus(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !painel.hidden) { abrir(false); botao.focus(); return; }
    // Atalho "/" abre a busca (como em muitos sites), menos quando já está digitando em algum campo.
    const t = e.target as HTMLElement;
    if (e.key === '/' && painel.hidden && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(t.tagName) && !t.isContentEditable) { e.preventDefault(); abrir(true); }
  });
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (!painel.hidden && !t.closest('#busca-painel') && !t.closest('.busca-toggle')) abrir(false);
    // Abrir o menu fecha a busca.
    if (t.closest('.menu-toggle') && !painel.hidden) abrir(false);
  });
}

// ---------- Página /busca/ ----------
function iniciarPagina() {
  const input = document.getElementById('busca-pagina') as HTMLInputElement | null;
  const lista = document.getElementById('busca-pagina-lista');
  if (!input || !lista) return;
  const render = ligar(input, lista, {
    limite: 30,
    sugestoes: document.querySelector<HTMLElement>('.busca-pagina-sugestoes') ?? undefined,
    aoMudar: (q) => {
      const url = new URL(location.href);
      if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    },
  });
  input.closest('form')?.addEventListener('submit', (e) => e.preventDefault());
  const q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q; carregar().then(render); }
}

iniciarTopo();
iniciarPagina();
