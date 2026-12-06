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
  atualizado TEXT NOT NULL,
  criado TEXT                     -- quando o edital entrou na base (resumo do alerta pega os dos últimos 3 dias)
);
CREATE INDEX IF NOT EXISTS idx_editais_uf_enc ON editais (uf, encerramento);
CREATE INDEX IF NOT EXISTS idx_editais_enc ON editais (encerramento);

-- Índice de texto da busca por palavra (o Worker cria sozinho no cron; ver garantirIndiceTexto em src/index.js).
-- Sem ele, cada busca por palavra lê a tabela inteira e estoura o limite grátis de leituras do D1.
CREATE VIRTUAL TABLE IF NOT EXISTS editais_fts USING fts5(objeto_norm, content='editais', content_rowid='rowid', detail=none, columnsize=0);
CREATE TRIGGER IF NOT EXISTS editais_fts_ai AFTER INSERT ON editais BEGIN
  INSERT INTO editais_fts(rowid, objeto_norm) VALUES (new.rowid, new.objeto_norm);
END;
CREATE TRIGGER IF NOT EXISTS editais_fts_ad AFTER DELETE ON editais BEGIN
  INSERT INTO editais_fts(editais_fts, rowid, objeto_norm) VALUES ('delete', old.rowid, old.objeto_norm);
END;
CREATE TRIGGER IF NOT EXISTS editais_fts_au AFTER UPDATE OF objeto_norm ON editais WHEN old.objeto_norm IS NOT new.objeto_norm BEGIN
  INSERT INTO editais_fts(editais_fts, rowid, objeto_norm) VALUES ('delete', old.rowid, old.objeto_norm);
  INSERT INTO editais_fts(rowid, objeto_norm) VALUES (new.rowid, new.objeto_norm);
END;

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
  ativo INTEGER NOT NULL DEFAULT 1,
  boas_vindas TEXT,               -- quando a mensagem de boas-vindas saiu
  ultimo_envio TEXT,              -- dia (AAAA-MM-DD) do último resumo
  confirmado INTEGER DEFAULT 0    -- respondeu OK no WhatsApp
);

-- Editais já mandados para cada alerta (para não repetir).
CREATE TABLE IF NOT EXISTS envios (
  alerta_id INTEGER NOT NULL,
  edital_id TEXT NOT NULL,
  em TEXT NOT NULL,
  PRIMARY KEY (alerta_id, edital_id)
);

CREATE TABLE IF NOT EXISTS limites (
  chave TEXT PRIMARY KEY,
  n INTEGER NOT NULL
);
