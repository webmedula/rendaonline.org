// Feriados nacionais, pontos facultativos e feriados estaduais.
// Datas fixas vêm das leis federais (Lei 662/1949, 6.802/1980, 14.759/2023) e as móveis são calculadas pela Páscoa.
// Feriados estaduais: conferir todo fim de ano (governos mudam datas por decreto).

export interface Feriado {
  /** AAAA-MM-DD */
  data: string;
  nome: string;
  tipo: 'nacional' | 'facultativo' | 'estadual';
}

const iso = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
export const dataUTC = (s: string) => new Date(`${s}T00:00:00Z`);
const mais = (d: Date, dias: number) => new Date(d.getTime() + dias * 86400000);

/** Domingo de Páscoa (algoritmo de Meeus/Butcher). */
export function pascoa(ano: number): Date {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(ano, mes - 1, dia));
}

export function feriadosNacionais(ano: number): Feriado[] {
  const p = pascoa(ano);
  const n = (md: string, nome: string): Feriado => ({ data: `${ano}-${md}`, nome, tipo: 'nacional' });
  return [
    n('01-01', 'Confraternização Universal'),
    { data: iso(mais(p, -2)), nome: 'Sexta-feira Santa (Paixão de Cristo)', tipo: 'nacional' as const },
    n('04-21', 'Tiradentes'),
    n('05-01', 'Dia do Trabalho'),
    n('09-07', 'Independência do Brasil'),
    n('10-12', 'Nossa Senhora Aparecida'),
    n('11-02', 'Finados'),
    n('11-15', 'Proclamação da República'),
    n('11-20', 'Dia da Consciência Negra'),
    n('12-25', 'Natal'),
  ].sort((a, b) => a.data.localeCompare(b.data));
}

/** Pontos facultativos mais comuns: não são feriado por lei federal, mas muita empresa e todo banco param. */
export function pontosFacultativos(ano: number): Feriado[] {
  const p = pascoa(ano);
  const f = (d: Date, nome: string): Feriado => ({ data: iso(d), nome, tipo: 'facultativo' });
  return [
    f(mais(p, -48), 'Carnaval (segunda-feira)'),
    f(mais(p, -47), 'Carnaval (terça-feira)'),
    f(mais(p, -46), 'Quarta-feira de Cinzas (até as 14h)'),
    f(mais(p, 60), 'Corpus Christi'),
  ];
}

export const UFS: Record<string, string> = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo',
  GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba',
  PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul',
  RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins',
};

// Feriados estaduais de data fixa (MM-DD). Fonte de conferência: https://genyo.com.br/feriados-estaduais/ (dez/2026).
// GO, MT, MG e PR não têm feriado estadual de data fixa; SC comemora a data magna no domingo.
const ESTADUAIS: Record<string, [string, string][]> = {
  AC: [['01-20', 'Dia do Católico'], ['01-23', 'Dia do Evangélico'], ['03-08', 'Dia Internacional da Mulher'], ['06-15', 'Aniversário do Acre'], ['09-05', 'Dia da Amazônia'], ['11-17', 'Tratado de Petrópolis']],
  AL: [['06-24', 'São João'], ['09-16', 'Emancipação Política de Alagoas'], ['11-30', 'Dia do Evangélico']],
  AP: [['03-19', 'São José'], ['05-15', 'Dia de Cabralzinho'], ['09-13', 'Criação do Território Federal do Amapá']],
  AM: [['09-05', 'Elevação do Amazonas à categoria de Província']],
  BA: [['07-02', 'Independência da Bahia']],
  CE: [['03-25', 'Data Magna do Ceará']],
  DF: [['04-21', 'Fundação de Brasília'], ['11-30', 'Dia do Evangélico']],
  MA: [['07-28', 'Adesão do Maranhão à Independência']],
  MS: [['10-11', 'Criação do Estado de Mato Grosso do Sul']],
  PA: [['08-15', 'Adesão do Pará à Independência']],
  PB: [['08-05', 'Fundação do Estado da Paraíba']],
  PE: [['03-06', 'Revolução Pernambucana (Data Magna)']],
  PI: [['10-19', 'Dia do Piauí']],
  RJ: [['04-23', 'Dia de São Jorge']],
  RN: [['10-03', 'Mártires de Cunhaú e Uruaçu']],
  RS: [['09-20', 'Revolução Farroupilha']],
  RO: [['01-04', 'Instalação do Estado de Rondônia']],
  RR: [['10-05', 'Criação do Estado de Roraima']],
  SP: [['07-09', 'Revolução Constitucionalista']],
  SE: [['07-08', 'Emancipação Política de Sergipe']],
  TO: [['08-15', 'Senhor do Bonfim'], ['09-08', 'Nossa Senhora da Natividade'], ['10-05', 'Criação do Estado do Tocantins']],
};

export function feriadosEstaduais(uf: string, ano: number): Feriado[] {
  const lista: Feriado[] = (ESTADUAIS[uf] ?? []).map(([md, nome]) => ({ data: `${ano}-${md}`, nome, tipo: 'estadual' as const }));
  // No Rio de Janeiro a terça de Carnaval é feriado estadual (Lei 5.243/2008).
  if (uf === 'RJ') lista.push({ data: iso(mais(pascoa(ano), -47)), nome: 'Carnaval (terça-feira)', tipo: 'estadual' });
  return lista.sort((a, b) => a.data.localeCompare(b.data));
}

export const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const diaSemana = (data: string) => dataUTC(data).getUTCDay();
export const dataBR = (data: string) => `${data.slice(8, 10)}/${data.slice(5, 7)}/${data.slice(0, 4)}`;

/** Um feriado na terça ou quinta "emenda"; na segunda ou sexta vira feriadão. */
export function folgaProlongada(data: string): string {
  const d = diaSemana(data);
  if (d === 1 || d === 5) return 'Feriadão de 3 dias';
  if (d === 2 || d === 4) return 'Dá para emendar (4 dias)';
  if (d === 3) return 'Meio da semana';
  return 'Cai no fim de semana';
}

export interface ContagemDias {
  corridos: number;
  uteis: number;
  sabados: number;
  domingos: number;
  feriados: Feriado[];
}

/** Conta dias entre duas datas (as duas incluídas). Dia útil = segunda a sexta (ou a sábado) que não é feriado. */
export function contarDias(inicio: string, fim: string, opts: { uf?: string; sabadoUtil?: boolean; facultativos?: boolean } = {}): ContagemDias {
  let a = dataUTC(inicio), b = dataUTC(fim);
  if (a > b) [a, b] = [b, a];
  const mapa = new Map<string, Feriado>();
  for (let ano = a.getUTCFullYear(); ano <= b.getUTCFullYear(); ano++) {
    const todos = [...(opts.facultativos ? pontosFacultativos(ano) : []), ...(opts.uf ? feriadosEstaduais(opts.uf, ano) : []), ...feriadosNacionais(ano)];
    for (const f of todos) mapa.set(f.data, f);
  }
  const r: ContagemDias = { corridos: 0, uteis: 0, sabados: 0, domingos: 0, feriados: [] };
  for (let d = a; d <= b; d = mais(d, 1)) {
    r.corridos++;
    const w = d.getUTCDay();
    const f = mapa.get(iso(d));
    if (w === 0) r.domingos++;
    if (w === 6) r.sabados++;
    const diaDeTrabalho = w !== 0 && (w !== 6 || opts.sabadoUtil);
    if (f && diaDeTrabalho && !f.nome.includes('Cinzas')) r.feriados.push(f);
    else if (diaDeTrabalho) r.uteis++;
  }
  return r;
}

export function ultimoDia(ano: number, mes: number) {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}
