// K-MOTOR — arquivos: hash/dedupe, reescrever links e ZIP (código nosso, sem dependência)
import { createHash } from "node:crypto";
import { deflateRawSync } from "node:zlib";

export const hash = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 16);
export const nomeSeguro = (s) =>
  String(s || "clone").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "clone";

export function extDeUrl(url, tipo = "") {
  const m = new URL(url).pathname.match(/\.([a-z0-9]{2,5})$/i);
  if (m) return m[1].toLowerCase();
  if (tipo.includes("css")) return "css";
  if (tipo.includes("javascript")) return "js";
  if (tipo.includes("png")) return "png";
  if (tipo.includes("jpeg") || tipo.includes("jpg")) return "jpg";
  if (tipo.includes("svg")) return "svg";
  if (tipo.includes("woff2")) return "woff2";
  if (tipo.includes("json")) return "json";
  return "bin";
}

// Baixa um asset e devolve {caminho, conteudo} deduplicado por hash, ou null.
export async function baixarAsset(url, arquivos, limiteBytes = 8 * 1024 * 1024) {
  try {
    const r = await fetch(url, { redirect: "follow", headers: { "user-agent": "K-MOTOR/KORVIL" } });
    if (!r.ok) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (!buf.length || buf.length > limiteBytes) return null;
    const caminho = `assets/${hash(buf)}.${extDeUrl(url, r.headers.get("content-type") || "")}`;
    if (!arquivos.has(caminho)) arquivos.set(caminho, buf);
    return caminho;
  } catch { return null; }
}

// Troca URLs absolutas conhecidas por caminhos locais relativos.
export function reescreverHtml(html, mapaUrlParaCaminho, prefixo = "../") {
  let saida = String(html);
  for (const [url, caminho] of mapaUrlParaCaminho) {
    saida = saida.split(url).join(prefixo + caminho);
    try { saida = saida.split(new URL(url).pathname).join(prefixo + caminho); } catch {}
  }
  return saida;
}

const TABELA_CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return t;
})();
export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = TABELA_CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ZIP válido (deflate) a partir de Map<caminho, Buffer|string>. Sem biblioteca.
export function criarZip(arquivos) {
  const partes = [], central = [];
  let desloc = 0;
  for (const [nome, conteudo] of arquivos) {
    const dados = Buffer.isBuffer(conteudo) ? conteudo : Buffer.from(String(conteudo));
    const nomeBuf = Buffer.from(nome, "utf8");
    const comprimido = deflateRawSync(dados, { level: 9 });
    const crc = crc32(dados);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(8, 8);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(comprimido.length, 18);
    local.writeUInt32LE(dados.length, 22); local.writeUInt16LE(nomeBuf.length, 26);
    partes.push(local, nomeBuf, comprimido);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(8, 10);
    cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comprimido.length, 20);
    cen.writeUInt32LE(dados.length, 24); cen.writeUInt16LE(nomeBuf.length, 28);
    cen.writeUInt32LE(desloc, 42);
    central.push(cen, nomeBuf);
    desloc += 30 + nomeBuf.length + comprimido.length;
  }
  const tamCentral = central.reduce((s, b) => s + b.length, 0);
  const fim = Buffer.alloc(22);
  fim.writeUInt32LE(0x06054b50, 0);
  fim.writeUInt16LE(arquivos.size, 8); fim.writeUInt16LE(arquivos.size, 10);
  fim.writeUInt32LE(tamCentral, 12); fim.writeUInt32LE(desloc, 16);
  return Buffer.concat([...partes, ...central, fim]);
}
