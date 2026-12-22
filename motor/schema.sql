-- K-MOTOR — SQLite: robôs, tarefas, clones e histórico (banco local no PC)
CREATE TABLE IF NOT EXISTS robos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL, url TEXT NOT NULL, modo TEXT DEFAULT 'auto',
  criado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tarefas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job TEXT, nome TEXT, url TEXT, modo TEXT, status TEXT, criado_em TEXT
);
CREATE TABLE IF NOT EXISTS clones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT, url TEXT, pasta TEXT, criado_em TEXT
);
CREATE TABLE IF NOT EXISTS capturas_kprint (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clone_nome TEXT, caminho TEXT, tipo TEXT DEFAULT 'print', criado_em TEXT
);
CREATE INDEX IF NOT EXISTS idx_tarefas_criado ON tarefas(criado_em);
