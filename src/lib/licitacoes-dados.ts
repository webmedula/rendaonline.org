// Lê as licitações do dia (src/data/licitacoes-snapshot.json, gerado por scripts/licitacoes-snapshot.mjs)
// para as páginas fixas por estado e por ramo. Sem o arquivo (build local), as páginas saem sem lista e com noindex.
import { readFileSync } from 'node:fs';
import { ARQUIVO_SNAPSHOT, MIN_ITENS_INDEXAR } from './licitacoes-paginas.mjs';

export type Edital = {
  id: string; cnpj: string; ano: number; seq: number; numero: string | null; objeto: string; orgao: string | null;
  municipio: string | null; uf: string | null; modalidade_id: number | null; modalidade: string | null; valor: number | null;
  srp: number; abertura: string | null; encerramento: string | null; link_origem: string | null;
};
type Grupo = { itens: Edital[]; mais: boolean };
type Snapshot = { geradoEm: string | null; estados: Record<string, Grupo>; ramos: Record<string, Grupo> };

let cache: Snapshot | null = null;
export function snapshot(): Snapshot {
  if (cache) return cache;
  try {
    cache = JSON.parse(readFileSync(ARQUIVO_SNAPSHOT, 'utf8')) as Snapshot;
  } catch {
    cache = { geradoEm: null, estados: {}, ramos: {} };
  }
  return cache;
}

/** O PNCP manda as datas no horário de Brasília, sem fuso. */
export const dataBR = (s: string | null) => (s ? new Date(s + '-03:00') : null);

/** Só as que ainda estão abertas na hora do build. */
function abertas(g: Grupo | undefined): Grupo {
  const agora = Date.now();
  const itens = (g?.itens ?? []).filter((x) => {
    const d = dataBR(x.encerramento);
    return d && d.getTime() > agora;
  });
  return { itens, mais: g?.mais ?? false };
}

export const doEstado = (uf: string) => abertas(snapshot().estados[uf]);
export const doRamo = (slug: string) => abertas(snapshot().ramos[slug]);
export const indexavel = (g: Grupo) => g.itens.length >= MIN_ITENS_INDEXAR;

export function atualizadoEm() {
  const g = snapshot().geradoEm;
  return g ? new Date(g) : null;
}

export const fmtData = (d: Date, opts: Intl.DateTimeFormatOptions = { dateStyle: 'short', timeStyle: 'short' }) =>
  d.toLocaleString('pt-BR', { ...opts, timeZone: 'America/Sao_Paulo' });

export const brl = (v: number | null) =>
  v && v >= 1 ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: v >= 1000 ? 0 : 2 }) : 'não informado';

/** Conta por chave e devolve as `n` mais frequentes. */
export function topo<T>(itens: T[], chave: (x: T) => string | null | undefined, n = 5) {
  const m = new Map<string, number>();
  for (const x of itens) {
    const k = chave(x);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

export function resumo(itens: Edital[]) {
  const dispensas = itens.filter((x) => x.modalidade_id === 8).length;
  const pregoes = itens.filter((x) => x.modalidade_id === 6 || x.modalidade_id === 7).length;
  const comValor = itens.filter((x) => x.valor && x.valor >= 1).map((x) => x.valor!).sort((a, b) => a - b);
  const mediana = comValor.length ? comValor[Math.floor(comValor.length / 2)] : null;
  const ate3dias = itens.filter((x) => {
    const d = dataBR(x.encerramento);
    return d && d.getTime() - Date.now() < 3 * 864e5;
  }).length;
  return { dispensas, pregoes, mediana, ate3dias };
}
