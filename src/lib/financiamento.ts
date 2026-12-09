// Matemática do simulador de financiamento imobiliário (SAC e Price, juros compostos mensais).
// Roda no navegador e no build (exemplos das páginas). Nenhum dado digitado sai do aparelho.
import { parcela as parcelaPrice } from './divida';

export type Sistema = 'sac' | 'price';
/** Depois de uma amortização extra: manter a parcela e encurtar o prazo, ou manter o prazo e baixar a parcela. */
export type Modo = 'prazo' | 'parcela';

/** Taxa mensal equivalente a uma taxa anual efetiva (ambas decimais). */
export const mensalDeAnual = (a: number) => Math.pow(1 + a, 1 / 12) - 1;

export interface Simulacao {
  meses: number;
  juros: number;
  pago: number;
  primeira: number;
  ultima: number;
  /** Saldo devedor no fim de cada ano (índice 0 = fim do 1º ano). */
  saldoAno: number[];
  /** Juros pagos em cada ano. */
  jurosAno: number[];
  /** Parcela do primeiro mês de cada ano. */
  parcelaAno: number[];
}

export interface Opcoes {
  saldo: number;
  /** Taxa mensal (decimal). */
  i: number;
  /** Parcelas que faltam. */
  n: number;
  sistema: Sistema;
  /** Amortização extra logo antes da 1ª parcela (ex.: FGTS hoje). */
  extraHoje?: number;
  /** Repetir o mesmo valor extra a cada `cada` meses (ex.: FGTS a cada 24 meses). */
  repetir?: { valor: number; cada: number };
  modo?: Modo;
  /** Custo fixo por mês somado à parcela (seguros MIP/DFI e taxa de administração). */
  fixoMes?: number;
}

/**
 * Simula mês a mês. No SAC, "reduzir prazo" mantém a amortização mensal e "reduzir parcela" recalcula a amortização
 * pelo prazo restante. Na Price, "reduzir prazo" mantém a parcela e "reduzir parcela" recalcula a parcela fixa.
 */
export function simular(o: Opcoes): Simulacao {
  const { i, sistema } = o;
  const modo = o.modo ?? 'prazo';
  const fixo = o.fixoMes ?? 0;
  let s = o.saldo;
  let restantes = o.n;
  let amortSac = 0;
  let pmt = 0;
  const recalc = () => {
    if (s <= 0.005) return;
    if (sistema === 'sac') amortSac = s / restantes;
    else pmt = parcelaPrice(s, i, restantes);
  };
  recalc();
  // Extra de hoje: no modo "prazo" a parcela (Price) ou a amortização (SAC) do contrato continuam as mesmas.
  if (o.extraHoje && o.extraHoje > 0) {
    s = Math.max(0, s - o.extraHoje);
    if (modo === 'parcela') recalc();
    else if (sistema === 'sac' && s > 0.005) restantes = Math.ceil(s / amortSac - 1e-9);
  }
  let juros = 0;
  let pago = 0;
  let meses = 0;
  let primeira = 0;
  let ultima = 0;
  const saldoAno: number[] = [];
  const jurosAno: number[] = [];
  const parcelaAno: number[] = [];
  let jAno = 0;
  while (s > 0.005 && meses < 1200) {
    // Amortização extra programada (antes da parcela do mês).
    if (o.repetir && o.repetir.valor > 0 && meses > 0 && meses % o.repetir.cada === 0) {
      s = Math.max(0, s - o.repetir.valor);
      if (s <= 0.005) break;
      if (modo === 'parcela') recalc();
      else if (sistema === 'sac') {
        restantes = Math.ceil(s / amortSac - 1e-9);
      }
    }
    const j = s * i;
    let amort = sistema === 'sac' ? amortSac : pmt - j;
    if (amort <= 0) amort = s; // segurança: taxa absurda
    if (amort > s || restantes <= 1) amort = s;
    const p = amort + j;
    if (meses === 0) primeira = p + fixo;
    if (meses % 12 === 0) parcelaAno.push(p + fixo);
    ultima = p + fixo;
    s -= amort;
    juros += j;
    jAno += j;
    pago += p + fixo;
    meses++;
    restantes = Math.max(1, restantes - 1);
    if (meses % 12 === 0 || s <= 0.005) {
      saldoAno.push(Math.max(0, s));
      jurosAno.push(jAno);
      jAno = 0;
    }
  }
  return { meses, juros, pago, primeira, ultima, saldoAno, jurosAno, parcelaAno };
}

/** Parcela do próximo mês para um saldo, taxa e prazo (sem seguros). */
export function primeiraParcela(saldo: number, i: number, n: number, sistema: Sistema): number {
  if (n <= 0 || saldo <= 0) return 0;
  return sistema === 'sac' ? saldo / n + saldo * i : parcelaPrice(saldo, i, n);
}
