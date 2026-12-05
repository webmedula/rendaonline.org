# licitacoes-api

Worker da Cloudflare que alimenta a página [rendaonline.org/licitacoes/](https://rendaonline.org/licitacoes/).

- **Coleta (cron a cada minuto):** lê 4 páginas da API de consulta do PNCP (`/v1/contratacoes/proposta`), alternando entre
  todas as modalidades e só dispensas, e grava no D1 `licitacoes-db` apenas os editais novos ou alterados. Quando termina uma
  volta completa, apaga os que já encerraram.
- **Busca:** `GET /api/editais?q=&uf=&mun=&mod=&vmax=&ate=&offset=` devolve 30 editais por vez, do prazo mais curto ao mais longo.
- **Situação da coleta:** `GET /api/status`.
- **Alerta no WhatsApp:** `POST /api/alertas` grava o cadastro na tabela `alertas` (um por número de WhatsApp).
  Para ver os cadastros: painel da Cloudflare → Storage & Databases → D1 → licitacoes-db → tabela `alertas`.

Endereço: https://licitacoes-api.contato-255.workers.dev (definido em `LICITACOES_API`, em `src/consts.ts`).

Limites do plano grátis a observar: 100 mil linhas gravadas e 5 milhões lidas por dia no D1, 10 ms de CPU por execução.
Se o uso crescer, o plano Workers Paid (US$ 5/mês) resolve com folga.
