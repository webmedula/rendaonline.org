// Lógica do simulador de financiamento imobiliário (/ferramentas/simulador-financiamento-imobiliario/). Roda só no navegador.
import { brl } from '../lib/calc';
import { bind, num } from '../lib/ui';
import { pct, duracao } from '../lib/divida';
import { simular, mensalDeAnual, type Sistema, type Simulacao } from '../lib/financiamento';

const f = document.getElementById('f') as HTMLFormElement;
const r = document.getElementById('r') as HTMLElement;
const el = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
const int = (n: string) => Math.floor(num(el(n)));
type Aba = 'amortizar' | 'comparar' | 'portar';

function aba(): Aba {
  const v = el('aba').value;
  return v === 'comparar' || v === 'portar' ? v : 'amortizar';
}

function sync() {
  const a = aba();
  f.querySelectorAll<HTMLElement>('[data-show]').forEach((node) => {
    node.hidden = !node.dataset.show!.split(' ').includes(a);
  });
  f.querySelectorAll<HTMLButtonElement>('[data-aba]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.aba === a)));
  const btn = f.querySelector<HTMLButtonElement>('button[type=submit]')!;
  btn.textContent = a === 'amortizar' ? 'Ver quanto economizo' : a === 'comparar' ? 'Comparar SAC e Price' : 'Ver se a portabilidade compensa';
}
f.querySelectorAll<HTMLButtonElement>('[data-aba]').forEach((b) =>
  b.addEventListener('click', () => {
    el('aba').value = b.dataset.aba!;
    sync();
    if (!r.hidden) f.requestSubmit();
  }),
);
sync();

const card = (label: string, value: string, sub = '') =>
  `<div class="dv-card"><span>${label}</span><strong>${value}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`;
const alerta = (html: string, tipo: 'warn' | 'info' = 'info') => `<p class="dv-alert dv-alert--${tipo}">${html}</p>`;
const compartilhar = `<p class="dv-share"><a class="btn btn-outline" href="#" data-share>Enviar esta simulação no WhatsApp</a></p>`;
const anos = (m: number) => duracao(m);
/** "R$ 290 mil" (para tabelas estreitas no celular). */
const r0 = (v: number) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
const mil = (v: number) => (v < 1000 ? r0(v) : `R$ ${Math.round(v / 1000).toLocaleString('pt-BR')} mil`);

/** Taxa mensal efetiva somando a TR (opcional). */
function taxaMes(campo: string): number {
  const a = num(el(campo)) / 100;
  if (a <= 0) throw new Error('Digite a taxa de juros ao ano (ex.: 11,5).');
  if (a > 0.6) throw new Error('A taxa deve ser ao ano. Se você tem a taxa ao mês, multiplique por 12 só para ter uma ideia (ex.: 0,95% ao mês ≈ 12% ao ano).');
  const tr = num(el('tr')) / 100;
  return (1 + mensalDeAnual(a)) * (1 + Math.max(0, tr)) - 1;
}
const sistema = (): Sistema => (el('sistema').value === 'price' ? 'price' : 'sac');
const fixo = () => Math.max(0, num(el('fixo')));
const notaTr = () =>
  num(el('tr')) > 0
    ? `Com correção pela TR de ${num(el('tr')).toLocaleString('pt-BR')}% ao mês somada aos juros (a parcela e os juros incluem a correção).`
    : 'Sem correção pela TR. Em contratos com TR os valores reais ficam um pouco maiores; informe a TR em "Mais opções".';

function barras(itens: { nome: string; valor: number; destaque?: boolean }[]) {
  const max = Math.max(...itens.map((x) => x.valor), 1);
  return `<div class="fi-bars">${itens
    .map(
      (x) =>
        `<div class="fi-bar${x.destaque ? ' fi-bar--on' : ''}"><span>${x.nome}</span><div><i style="width:${Math.max(2, (x.valor / max) * 100)}%"></i></div><strong>${brl(x.valor)}</strong></div>`,
    )
    .join('')}</div>`;
}

// == Amortizar / FGTS ==
function calcAmortizar() {
  const saldo = num(el('saldo'));
  const n = int('faltam');
  const extra = num(el('extra'));
  if (saldo <= 0) throw new Error('Digite o saldo devedor de hoje.');
  if (n <= 0) throw new Error('Digite quantas parcelas faltam.');
  if (extra <= 0) throw new Error('Digite o valor que você quer usar para amortizar (FGTS ou dinheiro guardado).');
  const i = taxaMes('taxa');
  const sis = sistema();
  const fx = fixo();
  const quita = extra >= saldo;
  const base = simular({ saldo, i, n, sistema: sis, fixoMes: fx });
  if (quita) {
    return `<div class="result-hero dv-hero"><p>Esse valor quita o financiamento</p><strong>${brl(base.juros)} de juros a menos</strong>
      <p>O saldo é ${brl(saldo)}. Com ${brl(extra)} você paga tudo e ainda sobram ${brl(extra - saldo)}. Peça ao banco o valor exato de quitação na data.</p></div>${compartilhar}`;
  }
  const rep = el('repetir').checked ? { valor: extra, cada: 24 } : undefined;
  const pz = simular({ saldo, i, n, sistema: sis, extraHoje: extra, repetir: rep, modo: 'prazo', fixoMes: fx });
  const pc = simular({ saldo, i, n, sistema: sis, extraHoje: extra, repetir: rep, modo: 'parcela', fixoMes: fx });
  const ecoPz = base.juros - pz.juros;
  const ecoPc = base.juros - pc.juros;
  const usos = rep ? Math.floor((pz.meses - 1) / 24) + 1 : 1;
  let html = `<div class="result-hero dv-hero">
      <p>Reduzindo o prazo, você economiza</p>
      <strong>${brl(ecoPz)} de juros</strong>
      <p>O financiamento termina <strong>${anos(n - pz.meses)} antes</strong> (${pz.meses} parcelas em vez de ${n})${rep ? `, usando ${brl(extra)} ${usos} vezes` : ''}.</p>
    </div>`;
  html += `<div class="table-scroll"><table class="dv-swap__t fi-cmp"><thead><tr><th></th><th>Sem amortizar</th><th>Reduzir prazo</th><th>Reduzir parcela</th></tr></thead><tbody>
    <tr><td>Parcela</td><td>${r0(base.primeira)}</td><td>${r0(pz.primeira)}</td><td><strong>${r0(pc.primeira)}</strong></td></tr>
    <tr><td>Faltam</td><td>${base.meses}</td><td><strong>${pz.meses}</strong></td><td>${pc.meses}</td></tr>
    <tr><td>Juros</td><td>${mil(base.juros)}</td><td>${mil(pz.juros)}</td><td>${mil(pc.juros)}</td></tr>
    <tr class="dv-now"><td>Economia</td><td>—</td><td>${mil(ecoPz)}</td><td>${mil(ecoPc)}</td></tr>
  </tbody></table></div>`;
  html += barras([
    { nome: 'Sem amortizar', valor: base.juros },
    { nome: 'Reduzir parcela', valor: pc.juros },
    { nome: 'Reduzir prazo', valor: pz.juros, destaque: true },
  ]);
  const dif = ecoPz - ecoPc;
  html += `<div class="dv-cards">
    ${card('Parcela cai (reduzir parcela)', brl(base.primeira - pc.primeira), 'por mês, logo de cara')}
    ${card('Prazo cai (reduzir prazo)', anos(n - pz.meses))}
    ${card('Vantagem de reduzir o prazo', brl(Math.max(0, dif)), 'a mais de economia')}
    ${card('Cada R$ 1 amortizado poupa', brl(ecoPz / (extra * usos)), 'de juros, reduzindo o prazo')}
  </div>`;
  html += alerta(
    `<strong>Qual escolher?</strong> Reduzir o prazo economiza ${brl(Math.max(0, dif))} a mais. Reduzir a parcela alivia ${brl(base.primeira - pc.primeira)} por mês já na próxima e faz sentido se o orçamento está apertado. Você escolhe a opção no banco, na hora de pedir a amortização.`,
  );
  if (rep) html += alerta('O FGTS só pode ser usado de novo no contrato depois de 2 anos. A simulação aplica o mesmo valor a cada 24 meses; na prática o valor depende do saldo que você tiver juntado.');
  html += `<p class="small muted">${notaTr()}${fx > 0 ? ` Inclui ${brl(fx)} por mês de seguros e taxas.` : ''}</p>`;
  html += passosFgts();
  return html + compartilhar;
}

function passosFgts() {
  return `<div class="dv-steps"><h3>Como pedir a amortização com o FGTS</h3><ol>
    <li>Confira o saldo do FGTS no app FGTS e se você cumpre as regras (3 anos de carteira, imóvel onde mora, sem outro imóvel na cidade).</li>
    <li>Peça no app ou na agência do banco que financiou. Na Caixa, pelo app Habitação Caixa.</li>
    <li>Escolha <strong>reduzir prazo</strong> ou <strong>reduzir parcela</strong>. Sem escolha, alguns bancos reduzem a parcela.</li>
    <li>Guarde a data: o próximo uso do FGTS no contrato só depois de 2 anos.</li>
  </ol></div>`;
}

// == SAC x Price ==
function calcComparar() {
  const v = num(el('valor'));
  const n = int('prazo');
  if (v <= 0) throw new Error('Digite o valor financiado.');
  if (n <= 0) throw new Error('Digite o prazo em meses.');
  const i = taxaMes('taxa');
  const fx = fixo();
  const s = simular({ saldo: v, i, n, sistema: 'sac', fixoMes: fx });
  const p = simular({ saldo: v, i, n, sistema: 'price', fixoMes: fx });
  const dif = p.juros - s.juros;
  let html = `<div class="result-hero dv-hero">
      <p>Pela SAC você paga</p>
      <strong>${brl(dif)} a menos de juros</strong>
      <p>Mas a primeira parcela da SAC é ${brl(s.primeira - p.primeira)} maior que a da Price.</p>
    </div>`;
  html += `<div class="table-scroll"><table class="dv-swap__t fi-cmp"><thead><tr><th></th><th>SAC</th><th>Price</th></tr></thead><tbody>
    <tr><td>Primeira parcela</td><td>${brl(s.primeira)}</td><td><strong>${brl(p.primeira)}</strong></td></tr>
    <tr><td>Última parcela</td><td><strong>${brl(s.ultima)}</strong></td><td>${brl(p.ultima)}</td></tr>
    <tr><td>Total de juros</td><td><strong>${brl(s.juros)}</strong></td><td>${brl(p.juros)}</td></tr>
    <tr><td>Total pago</td><td><strong>${brl(s.pago)}</strong></td><td>${brl(p.pago)}</td></tr>
  </tbody></table></div>`;
  html += barras([
    { nome: 'Juros na SAC', valor: s.juros, destaque: true },
    { nome: 'Juros na Price', valor: p.juros },
  ]);
  const renda = num(el('renda'));
  if (renda > 0) {
    const lim = renda * 0.3;
    const ok = (x: number) => (x <= lim ? 'cabe' : 'passa');
    html += alerta(
      `Com renda de ${brl(renda)}, o limite usual de 30% é ${brl(lim)} por mês. A primeira parcela da SAC (${brl(s.primeira)}) <strong>${ok(s.primeira)}</strong> e a da Price (${brl(p.primeira)}) <strong>${ok(p.primeira)}</strong> nesse limite.${s.primeira > lim ? ` Para a SAC caber, a renda precisaria ser de ${brl(s.primeira / 0.3)}.` : ''}`,
      s.primeira > lim && p.primeira > lim ? 'warn' : 'info',
    );
  }
  html += tabelaAnual(s, p);
  html += `<p class="small muted">${notaTr()}</p>`;
  return html + compartilhar;
}

function tabelaAnual(s: Simulacao, p: Simulacao) {
  const total = Math.max(s.saldoAno.length, p.saldoAno.length);
  const marcos = [1, 2, 3, 5, 10, 15, 20, 25, 30, 35].filter((a) => a <= total);
  const linhas = marcos
    .map(
      (a) =>
        `<tr><td>${a}º</td><td>${r0(s.parcelaAno[a - 1] ?? 0)}</td><td>${r0(p.parcelaAno[a - 1] ?? 0)}</td><td>${mil(s.saldoAno[a - 1] ?? 0)}</td><td>${mil(p.saldoAno[a - 1] ?? 0)}</td></tr>`,
    )
    .join('');
  return `<h3>Ano a ano</h3><div class="table-scroll"><table class="dv-swap__t fi-anual"><thead><tr><th>Ano</th><th>Parcela SAC</th><th>Parcela Price</th><th>Saldo SAC</th><th>Saldo Price</th></tr></thead><tbody>${linhas}</tbody></table></div>
  <p class="small muted">Parcela do primeiro mês de cada ano e saldo devedor no fim do ano.</p>`;
}

// == Portabilidade ==
function calcPortar() {
  const saldo = num(el('saldo'));
  const n = int('faltam');
  if (saldo <= 0) throw new Error('Digite o saldo devedor de hoje.');
  if (n <= 0) throw new Error('Digite quantas parcelas faltam.');
  const i = taxaMes('taxa');
  const iNova = taxaMes('nova');
  const custos = el('custos').value.trim() === '' ? 4000 : Math.max(0, num(el('custos')));
  const sis = sistema();
  const fx = fixo();
  const atual = simular({ saldo, i, n, sistema: sis, fixoMes: fx });
  const nova = simular({ saldo, i: iNova, n, sistema: sis, fixoMes: fx });
  const eco = atual.juros - nova.juros;
  const liquido = eco - custos;
  const ecoMes = atual.primeira - nova.primeira;
  if (iNova >= i) {
    return alerta('A taxa do outro banco não é menor que a sua. Nesse caso a portabilidade não compensa; vale pedir ao seu banco uma redução mostrando ofertas melhores.', 'warn');
  }
  const meses = ecoMes > 0 ? Math.ceil(custos / ecoMes) : Infinity;
  const ok = liquido > 0;
  let html = `<div class="result-hero dv-hero${ok ? '' : ' dv-hero--bad'}">
      <p>${ok ? 'Com a portabilidade você economiza' : 'A portabilidade não paga os custos'}</p>
      <strong>${ok ? `${brl(liquido)} no total` : `faltam ${brl(-liquido)}`}</strong>
      <p>${brl(eco)} a menos de juros, menos ${brl(custos)} de custos da troca. A parcela cai ${brl(ecoMes)} já no primeiro mês.</p>
    </div>`;
  html += `<div class="dv-port"><h3>De ${pct(Math.pow(1 + i, 12) - 1, 2)} para ${pct(Math.pow(1 + iNova, 12) - 1, 2)} ao ano</h3>
    <p class="small muted">Mesmo saldo, mesmo prazo (${n} parcelas) e mesmo sistema (${sis === 'sac' ? 'SAC' : 'Price'}).</p>
    <div class="dv-port__grid">
      <div><span>Parcela nova</span><strong>${brl(nova.primeira)}</strong><small>hoje: ${brl(atual.primeira)}</small></div>
      <div><span>Custos pagos em</span><strong>${Number.isFinite(meses) ? `${meses} ${meses > 1 ? 'meses' : 'mês'}` : '—'}</strong></div>
      <div class="dv-port__big"><span>Juros a menos</span><strong>${brl(eco)}</strong></div>
    </div></div>`;
  html += `<div class="dv-cards">
    ${card('Taxa atual ao mês', pct(i), num(el('tr')) > 0 ? 'com TR' : '')}
    ${card('Taxa nova ao mês', pct(iNova), num(el('tr')) > 0 ? 'com TR' : '')}
    ${card('Juros até o fim hoje', brl(atual.juros))}
    ${card('Juros até o fim no novo banco', brl(nova.juros))}
  </div>`;
  html += alerta(
    'Compare as propostas pelo <strong>CET</strong> (Custo Efetivo Total), que inclui seguros e tarifas, e não só pela taxa. A idade e o novo seguro podem mudar a parcela final. Leve a proposta ao seu banco antes: muitos baixam a taxa para não perder o cliente.',
  );
  html += `<div class="dv-steps"><h3>Como fazer a portabilidade</h3><ol>
    <li>Peça ao seu banco o saldo devedor, o CET e a matrícula atualizada do imóvel.</li>
    <li>Peça propostas de portabilidade em 2 ou 3 bancos e compare pelo CET.</li>
    <li>O banco novo avalia o imóvel, aprova o crédito e quita o saldo direto no banco antigo.</li>
    <li>A troca é averbada na matrícula do imóvel no cartório. Não tem ITBI.</li>
  </ol></div>`;
  html += `<p class="small muted">${notaTr()}</p>`;
  return html + compartilhar;
}

bind(f, r, () => {
  sync();
  const a = aba();
  return a === 'comparar' ? calcComparar() : a === 'portar' ? calcPortar() : calcAmortizar();
});

r.addEventListener('click', (ev) => {
  const a = (ev.target as HTMLElement).closest('[data-share]');
  if (!a) return;
  ev.preventDefault();
  const hero = r.querySelector('.dv-hero strong')?.textContent ?? '';
  const msg = `Simulei meu financiamento da casa: ${hero}. Faça a sua simulação: ${location.href}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
});
