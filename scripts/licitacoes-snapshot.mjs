// Baixa as licitações abertas do dia para as páginas fixas por estado e por ramo
// (/licitacoes/goias/, /licitacoes/material-de-limpeza/...). Grava src/data/licitacoes-snapshot.json,
// que o build lê para colocar a lista no HTML (o Google vê as licitações sem precisar rodar JavaScript).
//
// Roda no deploy antes do build. O arquivo fica no cache do GitHub Actions entre um deploy e outro:
// se tiver menos de LICITACOES_MAX_HORAS (padrão 8) horas, não baixa de novo. Assim os vários deploys
// do dia (artigos, robôs) não pesam no banco D1 do Worker; só os deploys agendados (2 por dia) atualizam.
//
// Uso: node scripts/licitacoes-snapshot.mjs [--forcar]

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { ESTADOS, RAMOS, ARQUIVO_SNAPSHOT, normTexto } from '../src/lib/licitacoes-paginas.mjs';

const API = process.env.LICITACOES_API || 'https://licitacoes-api.contato-255.workers.dev';
const MAX_HORAS = Number(process.env.LICITACOES_MAX_HORAS || 8);
const forcar = process.argv.includes('--forcar');
const PAGINAS_ESTADO = 2; // 2 x 30 = até 60 licitações por estado (consulta barata: usa o índice por UF)
const MAX_RAMO = 40;

let antigo = null;
try {
  antigo = JSON.parse(readFileSync(ARQUIVO_SNAPSHOT, 'utf8'));
} catch {}

if (!forcar && antigo?.geradoEm && Date.now() - Date.parse(antigo.geradoEm) < MAX_HORAS * 3600e3) {
  console.log(`Licitações: arquivo de ${antigo.geradoEm} ainda vale (menos de ${MAX_HORAS} h). Nada a baixar.`);
  process.exit(0);
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Se a API estiver fora, desiste logo (o build segue com a lista anterior) em vez de esperar dezenas de tentativas.
try {
  const r = await fetch(`${API}/api/status`, { headers: { Origin: 'https://rendaonline.org' }, signal: AbortSignal.timeout(15e3) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
} catch (e) {
  console.warn(`::warning::Licitações: API fora do ar (${e.message}). Mantendo a lista anterior.`);
  if (!antigo) {
    mkdirSync(dirname(ARQUIVO_SNAPSHOT), { recursive: true });
    writeFileSync(ARQUIVO_SNAPSHOT, JSON.stringify({ geradoEm: null, estados: {}, ramos: {} }));
  }
  process.exit(0);
}

async function editais(params) {
  const u = `${API}/api/editais?${new URLSearchParams(params)}`;
  for (let t = 1; t <= 3; t++) {
    try {
      const r = await fetch(u, {
        headers: { Accept: 'application/json', Origin: 'https://rendaonline.org', 'User-Agent': 'rendaonline.org build' },
        signal: AbortSignal.timeout(30e3),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (t === 3) throw new Error(`${u}: ${e.message}`);
      await espera(t * 2000);
    }
  }
}

const enxuto = (x) => ({ ...x, objeto: String(x.objeto || '').replace(/\s+/g, ' ').trim().slice(0, 600) });

/** Roda as tarefas com no máximo `n` ao mesmo tempo. */
async function emParalelo(tarefas, n) {
  const fila = [...tarefas];
  await Promise.all(Array.from({ length: n }, async () => {
    while (fila.length) await fila.shift()();
  }));
}

const novo = { geradoEm: new Date().toISOString(), estados: {}, ramos: {} };
let falhas = 0;
const tarefas = [];

for (const e of ESTADOS) {
  tarefas.push(async () => {
    try {
      const itens = [];
      let mais = false;
      for (let p = 0; p < PAGINAS_ESTADO; p++) {
        const d = await editais({ uf: e.uf, offset: String(p * 30) });
        itens.push(...d.itens);
        mais = d.mais;
        if (!d.mais) break;
      }
      novo.estados[e.uf] = { itens: itens.map(enxuto), mais };
    } catch (err) {
      falhas++;
      console.warn(`::warning::Licitações ${e.uf}: ${err.message}`);
      if (antigo?.estados?.[e.uf]) novo.estados[e.uf] = antigo.estados[e.uf];
    }
  });
}

for (const r of RAMOS) {
  tarefas.push(async () => {
    try {
      const vistos = new Map();
      let algumMais = false;
      // A primeira consulta (a principal do ramo) é lida em 2 páginas; as outras completam com sinônimos.
      const pedidos = [{ q: r.consultas[0], offset: '30' }, ...r.consultas.map((q) => ({ q }))];
      for (const p of pedidos) {
        const d = await editais(p);
        algumMais ||= d.mais;
        for (const x of d.itens) if (r.filtro.test(normTexto(x.objeto))) vistos.set(x.id, x);
      }
      const itens = [...vistos.values()].sort((a, b) => String(a.encerramento).localeCompare(String(b.encerramento))).slice(0, MAX_RAMO);
      novo.ramos[r.slug] = { itens: itens.map(enxuto), mais: algumMais || vistos.size > MAX_RAMO };
    } catch (err) {
      falhas++;
      console.warn(`::warning::Licitações ramo ${r.slug}: ${err.message}`);
      if (antigo?.ramos?.[r.slug]) novo.ramos[r.slug] = antigo.ramos[r.slug];
    }
  });
}

await emParalelo(tarefas, 3);

const total = ESTADOS.length + RAMOS.length;
if (falhas === total) {
  console.warn('::warning::Licitações: a API não respondeu. Mantendo o arquivo anterior (se houver).');
  process.exit(0);
}

mkdirSync(dirname(ARQUIVO_SNAPSHOT), { recursive: true });
writeFileSync(ARQUIVO_SNAPSHOT, JSON.stringify(novo));
const n = (o) => Object.values(o).reduce((s, x) => s + x.itens.length, 0);
if (process.argv.includes('--detalhes')) {
  for (const [k, g] of Object.entries(novo.estados)) console.log(`  ${k}: ${g.itens.length}${g.mais ? '+' : ''}`);
  for (const [k, g] of Object.entries(novo.ramos)) {
    console.log(`  ${k}: ${g.itens.length}${g.mais ? '+' : ''}`);
    for (const x of g.itens.slice(0, 4)) console.log(`      - ${x.objeto.slice(0, 110)}`);
  }
}
console.log(`Licitações: ${n(novo.estados)} em ${Object.keys(novo.estados).length} estados, ${n(novo.ramos)} em ${Object.keys(novo.ramos).length} ramos. Falhas: ${falhas}.`);
