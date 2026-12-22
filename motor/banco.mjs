// K-MOTOR — banco SQLite (node:sqlite, sem dependência): robôs, tarefas, clones, histórico
import { mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PASTA = dirname(fileURLToPath(import.meta.url));
let db = null;
export function abrirBanco() {
  if (db) return db;
  try {
    const { DatabaseSync } = process.getBuiltinModule
      ? process.getBuiltinModule("node:sqlite")
      : require("node:sqlite");
    mkdirSync(join(PASTA, ".local"), { recursive: true });
    db = new DatabaseSync(join(PASTA, ".local", "k-motor.db"));
    db.exec(readFileSync(join(PASTA, "schema.sql"), "utf8"));
  } catch { db = null; } // Node antigo sem sqlite: motor segue sem banco
  return db;
}
export function registrar(tabela, campos) {
  const banco = abrirBanco();
  if (!banco) return;
  const chaves = Object.keys(campos);
  try {
    banco.prepare(`INSERT INTO ${tabela} (${chaves.join(",")}) VALUES (${chaves.map(() => "?").join(",")})`)
      .run(...chaves.map((k) => campos[k]));
  } catch {}
}
export function historico(limite = 50) {
  const banco = abrirBanco();
  if (!banco) return [];
  try { return banco.prepare("SELECT * FROM tarefas ORDER BY id DESC LIMIT ?").all(limite); }
  catch { return []; }
}
