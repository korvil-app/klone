-- K-LONE: tabela de clones e histórico
CREATE TABLE IF NOT EXISTS clones(id INTEGER PRIMARY KEY,titulo TEXT,url TEXT,quando TEXT);
CREATE TABLE IF NOT EXISTS historico(id INTEGER PRIMARY KEY,acao TEXT,detalhe TEXT,quando TEXT);
SELECT titulo,url,quando FROM clones ORDER BY id DESC;
