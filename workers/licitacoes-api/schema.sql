-- Banco D1 "licitacoes-db" usado pelo Worker licitacoes-api.
CREATE TABLE IF NOT EXISTS editais (
  id TEXT PRIMARY KEY,            -- numeroControlePNCP
  cnpj TEXT NOT NULL,
  ano INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  numero TEXT,
  objeto TEXT NOT NULL,
  objeto_norm TEXT NOT NULL,      -- minúsculas e sem acento, para a busca
  orgao TEXT,
  municipio TEXT,
  municipio_norm TEXT,
  uf TEXT,
  ibge TEXT,
  modalidade_id INTEGER,
  modalidade TEXT,
  valor REAL,
  srp INTEGER,
  abertura TEXT,                  -- horário de Brasília, como o PNCP manda (AAAA-MM-DDTHH:MM:SS)
  encerramento TEXT,
  link_origem TEXT,
  h TEXT NOT NULL,                -- hash dos campos, para só gravar quando muda
  atualizado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_editais_uf_enc ON editais (uf, encerramento);
CREATE INDEX IF NOT EXISTS idx_editais_enc ON editais (encerramento);

CREATE TABLE IF NOT EXISTS estado (
  chave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS alertas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  whatsapp TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  uf TEXT,
  municipio TEXT,
  interesses TEXT,
  so_dispensa INTEGER NOT NULL DEFAULT 0,
  origem TEXT,
  utm TEXT,
  criado TEXT NOT NULL,
  atualizado TEXT NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS limites (
  chave TEXT PRIMARY KEY,
  n INTEGER NOT NULL
);
