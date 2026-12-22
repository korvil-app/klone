// K-MOTOR — segurança: o que o robô nunca faz sozinho e onde login fica guardado
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const PASTA_LOCAL = join(dirname(fileURLToPath(import.meta.url)), ".local");

export function validarUrl(u) {
  const url = new URL(String(u || ""));
  if (!/^https?:$/.test(url.protocol)) throw new Error("só link http/https");
  if (url.username || url.password) throw new Error("link com senha embutida não é aceito");
  return url.href;
}

// Cliques que o explorador NUNCA faz sozinho (precisam do dono).
const PERIGOSO = /(comprar|pagar|pagamento|checkout|excluir|deletar|apagar|remover conta|enviar|submit|confirmar pedido|finalizar|assinar|cancelar assinatura|sair|logout|log out|desconectar|transferir|pix|boleto)/i;
export function cliqueSeguro(texto) {
  return !PERIGOSO.test(String(texto || ""));
}

// Login/cookies: só no PC do dono, em motor/.local/ (gitignored), nunca no ZIP nem no repo.
export function guardarEstadoLogin(estado) {
  mkdirSync(PASTA_LOCAL, { recursive: true });
  writeFileSync(join(PASTA_LOCAL, "estado-login.json"), JSON.stringify(estado));
}
export function lerEstadoLogin() {
  const p = join(PASTA_LOCAL, "estado-login.json");
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; }
}
export function caminhoSeguro(nome) {
  return String(nome).replace(/\.\.+/g, ".").replace(/^\/+/, "").replace(/\\/g, "/");
}
