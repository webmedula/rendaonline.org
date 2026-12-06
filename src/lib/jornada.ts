// Jornada de trabalho depois da Emenda Constitucional 141/2026 (fim da escala 6x1).
// Promulgada em 16/10/2026: 60 dias depois o limite cai para 42h semanais com 2 repousos; 12 meses depois, 40h.
// Data de início 16/12/2026 conforme decreto de 19/11/2026 (Folha PE, IstoÉ Dinheiro 30/11/2026). Fontes: Agência Brasil (16/10/2026) e texto da emenda. Rever quando sair regulamentação nova.
import { dataUTC, feriadosNacionais, ultimoDia } from './feriados';

export const FASES = [
  { ate: '2026-12-15', limite: 44, divisor: 220, rotulo: 'até 15/12/2026' },
  { ate: '2027-12-15', limite: 42, divisor: 210, rotulo: 'de 16/12/2026 a 15/12/2027' },
  { ate: '9999-12-31', limite: 40, divisor: 200, rotulo: 'a partir de 16/12/2027' },
] as const;

export function faseEm(data: string) {
  return FASES.find((f) => data <= f.ate)!;
}

export type Escala =
  | { tipo: 'semanal'; folgas: number[]; horas: number }
  | { tipo: 'ciclo'; trabalha: number; folga: number; inicio: string; horas: number };

export const MODELOS = {
  '5x2': { nome: '5x2 (segunda a sexta)', escala: { tipo: 'semanal', folgas: [0, 6], horas: 8.4 } },
  '5x2-rod': { nome: '5x2 com folgas em outros dias', escala: { tipo: 'semanal', folgas: [0, 3], horas: 8.4 } },
  '6x1': { nome: '6x1 (uma folga por semana)', escala: { tipo: 'semanal', folgas: [0], horas: 7 } },
  '4x3': { nome: '4x3 (quatro dias de trabalho)', escala: { tipo: 'semanal', folgas: [0, 5, 6], horas: 10 } },
  '12x36': { nome: '12x36 (dia sim, dia não)', escala: { tipo: 'ciclo', trabalha: 1, folga: 1, inicio: '', horas: 12 } },
  '5x1': { nome: '5x1 (rodízio)', escala: { tipo: 'ciclo', trabalha: 5, folga: 1, inicio: '', horas: 7 } },
  '6x2': { nome: '6x2 (rodízio)', escala: { tipo: 'ciclo', trabalha: 6, folga: 2, inicio: '', horas: 8 } },
  '4x2': { nome: '4x2 (rodízio)', escala: { tipo: 'ciclo', trabalha: 4, folga: 2, inicio: '', horas: 9 } },
  outro: { nome: 'Outro rodízio (você define)', escala: { tipo: 'ciclo', trabalha: 3, folga: 1, inicio: '', horas: 8 } },
} as const satisfies Record<string, { nome: string; escala: Escala }>;
export type ModeloId = keyof typeof MODELOS;

const DIA = 86400000;

/** true = dia de trabalho. */
export function trabalhaEm(e: Escala, data: Date): boolean {
  if (e.tipo === 'semanal') return !e.folgas.includes(data.getUTCDay());
  const ciclo = Math.max(1, e.trabalha + e.folga);
  const dif = Math.round((data.getTime() - dataUTC(e.inicio).getTime()) / DIA);
  return ((dif % ciclo) + ciclo) % ciclo < e.trabalha;
}

export interface DiaEscala {
  data: string;
  dia: number;
  semana: number;
  trabalha: boolean;
  feriado?: string;
}

export interface ResumoMes {
  dias: DiaEscala[];
  trabalhados: number;
  folgas: number;
  horasMes: number;
  /** Média de horas por semana da escala (semana ou ciclo completo). */
  mediaSemanal: number;
  /** Maior sequência de dias seguidos de trabalho (olhando também a virada do mês). */
  maxSeguidos: number;
  domingosDeFolga: number;
  domingos: number;
  /** Menor número de folgas numa semana cheia (domingo a sábado) do mês. */
  minFolgasSemana: number;
  feriadosTrabalhados: number;
  limite: number;
  divisor: number;
  horasAcima: number;
}

/** Monta o mês. `trocas` inverte dias específicos (AAAA-MM-DD), usado na escala da equipe. */
export function montarMes(e: Escala, ano: number, mes: number, trocas: string[] = []): ResumoMes {
  const n = ultimoDia(ano, mes);
  const fer = new Map(feriadosNacionais(ano).map((f) => [f.data, f.nome]));
  const chave = (d: Date) => d.toISOString().slice(0, 10);
  const trab = (d: Date) => trabalhaEm(e, d) !== trocas.includes(chave(d));
  const dias: DiaEscala[] = [];
  for (let i = 1; i <= n; i++) {
    const d = new Date(Date.UTC(ano, mes - 1, i));
    dias.push({ data: chave(d), dia: i, semana: d.getUTCDay(), trabalha: trab(d), feriado: fer.get(chave(d)) });
  }
  const trabalhados = dias.filter((d) => d.trabalha).length;
  const horasMes = trabalhados * e.horas;
  // Média semanal: a do próprio modelo (semana ou ciclo completo), para o tamanho do mês não distorcer a conta.
  // Dias trocados à mão no quadro da equipe entram como diferença sobre essa média.
  const diasPorSemana = e.tipo === 'semanal' ? 7 - e.folgas.length : (e.trabalha / Math.max(1, e.trabalha + e.folga)) * 7;
  let trocados = 0;
  for (const d of dias) if (trocas.includes(d.data)) trocados += d.trabalha ? 1 : -1;
  const mediaSemanal = diasPorSemana * e.horas + (trocados * e.horas) / (n / 7);

  // Sequência: começa até 14 dias antes do mês para pegar a virada.
  let seq = 0, maxSeguidos = 0;
  const ini = new Date(Date.UTC(ano, mes - 1, 1));
  for (let k = -14; k < n; k++) {
    const d = new Date(ini.getTime() + k * DIA);
    seq = trab(d) ? seq + 1 : 0;
    if (k >= 0 && seq > maxSeguidos) maxSeguidos = seq;
  }

  // Folgas por semana cheia (domingo a sábado) que toca o mês.
  let minFolgasSemana = 7;
  const primeiroDom = new Date(ini.getTime() - ini.getUTCDay() * DIA);
  for (let s = primeiroDom; s.getTime() <= Date.UTC(ano, mes - 1, n); s = new Date(s.getTime() + 7 * DIA)) {
    let folgas = 0;
    for (let k = 0; k < 7; k++) if (!trab(new Date(s.getTime() + k * DIA))) folgas++;
    if (folgas < minFolgasSemana) minFolgasSemana = folgas;
  }

  const fase = faseEm(dias[n - 1].data);
  const doms = dias.filter((d) => d.semana === 0);
  return {
    dias,
    trabalhados,
    folgas: n - trabalhados,
    horasMes,
    mediaSemanal,
    maxSeguidos,
    domingos: doms.length,
    domingosDeFolga: doms.filter((d) => !d.trabalha).length,
    minFolgasSemana,
    feriadosTrabalhados: dias.filter((d) => d.trabalha && d.feriado).length,
    limite: fase.limite,
    divisor: fase.divisor,
    horasAcima: Math.max(0, mediaSemanal - fase.limite) * (n / 7),
  };
}

/** Avisos em linguagem simples sobre a escala, pela regra nova. */
export function avisos(r: ResumoMes): { nivel: 'ok' | 'atencao'; texto: string }[] {
  const a: { nivel: 'ok' | 'atencao'; texto: string }[] = [];
  const h = (x: number) => horasTexto(x);
  if (r.mediaSemanal > r.limite + 0.05)
    a.push({ nivel: 'atencao', texto: `A média de ${h(r.mediaSemanal)} por semana passa do limite de ${r.limite}h. São cerca de ${h(r.horasAcima)} no mês que devem ser pagas como hora extra ou compensadas.` });
  else a.push({ nivel: 'ok', texto: `A média de ${h(r.mediaSemanal)} por semana está dentro do limite de ${r.limite}h.` });
  if (r.minFolgasSemana < 2)
    a.push({ nivel: 'atencao', texto: `Há semana com menos de 2 folgas. Desde 16/12/2026 a regra geral são 2 repousos por semana; menos que isso só com acordo ou convenção coletiva que compense as folgas no mesmo mês.` });
  else a.push({ nivel: 'ok', texto: 'Todas as semanas têm pelo menos 2 folgas, como pede a regra nova.' });
  if (r.maxSeguidos > 6) a.push({ nivel: 'atencao', texto: `São ${r.maxSeguidos} dias seguidos de trabalho. Folga só depois do 7º dia consecutivo costuma gerar pagamento em dobro (OJ 410 do TST).` });
  if (r.domingos && r.domingosDeFolga === 0) a.push({ nivel: 'atencao', texto: 'Nenhum domingo de folga no mês. A Constituição pede que um dos repousos seja de preferência no domingo; confira o rodízio previsto na convenção da categoria.' });
  if (r.feriadosTrabalhados)
    a.push({ nivel: 'atencao', texto: `${r.feriadosTrabalhados === 1 ? 'Um feriado nacional cai' : `${r.feriadosTrabalhados} feriados nacionais caem`} em dia de trabalho. Em regra, feriado trabalhado é pago em dobro ou compensado com outra folga (na 12x36, a lei já considera compensado).` });
  return a;
}

/** 8.4 → "8h24" */
export function horasTexto(x: number): string {
  const min = Math.round(x * 60);
  const hh = Math.floor(min / 60), mm = min % 60;
  return mm ? `${hh}h${String(mm).padStart(2, '0')}` : `${hh}h`;
}

export function horaExtra(o: { salario: number; divisor: number; h50: number; h100: number; outroPct?: number; hOutro?: number; diasUteis?: number; descansos?: number }) {
  const valorHora = o.salario / o.divisor;
  const v50 = valorHora * 1.5 * o.h50;
  const v100 = valorHora * 2 * o.h100;
  const vOutro = valorHora * (1 + (o.outroPct ?? 0) / 100) * (o.hOutro ?? 0);
  const total = v50 + v100 + vOutro;
  const dsr = o.diasUteis && o.descansos ? (total / o.diasUteis) * o.descansos : 0;
  return { valorHora, hora50: valorHora * 1.5, hora100: valorHora * 2, v50, v100, vOutro, total, dsr, totalComDsr: total + dsr };
}

// Seguro-desemprego 2026 (MTE, valores desde 11/01/2026). ATUALIZAR em janeiro com o novo salário mínimo.
export const SD = { faixa1: 2222.17, faixa2: 3703.99, soma: 1777.74, teto: 2518.65, piso: 1621.0, ano: 2026 };

export function seguroDesemprego(salarios: number[], mesesTrabalhados: number, solicitacao: 1 | 2 | 3) {
  const validos = salarios.filter((s) => s > 0);
  const media = validos.length ? validos.reduce((a, b) => a + b, 0) / validos.length : 0;
  let parcela = media <= SD.faixa1 ? media * 0.8 : media <= SD.faixa2 ? (media - SD.faixa1) * 0.5 + SD.soma : SD.teto;
  parcela = Math.min(SD.teto, Math.max(SD.piso, parcela));
  const minimo = solicitacao === 1 ? 12 : solicitacao === 2 ? 9 : 6;
  let parcelas = 0;
  if (mesesTrabalhados >= minimo) parcelas = mesesTrabalhados >= 24 ? 5 : mesesTrabalhados >= 12 ? 4 : 3;
  return { media, parcela: Math.round(parcela * 100) / 100, parcelas, minimo, total: Math.round(parcela * parcelas * 100) / 100 };
}
