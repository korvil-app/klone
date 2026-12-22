// K-MOTOR — extrator HTML nosso (sem biblioteca): título, textos, links, imagens, tabelas
const limpar = (s) => String(s || "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/\s+/g, " ").trim();

function absoluto(href, base) {
  try { const u = new URL(href, base); return /^https?:$/.test(u.protocol) ? u.href : null; }
  catch { return null; }
}

export function extrairHtml(html, url) {
  const semScript = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  const titulo = limpar((semScript.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]) || new URL(url).hostname;
  const links = [], vistos = new Set();
  for (const m of semScript.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = absoluto(m[1], url);
    if (href && !vistos.has(href)) { vistos.add(href); links.push({ texto: limpar(m[2]).slice(0, 160), href }); }
  }
  const imagens = [];
  for (const m of semScript.matchAll(/<img\b[^>]*src\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    const src = absoluto(m[1], url);
    if (src) imagens.push({ src, alt: limpar((m[0].match(/alt\s*=\s*["']([^"']*)["']/i) || [])[1]) });
  }
  const assets = [];
  for (const m of semScript.matchAll(/<(?:link|script|source|video|audio)\b[^>]*(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const a = absoluto(m[1], url); if (a) assets.push(a);
  }
  for (const m of String(html).matchAll(/<script\b[^>]*src\s*=\s*["']([^"']+)["']/gi)) {
    const a = absoluto(m[1], url); if (a) assets.push(a);
  }
  const titulos = [...semScript.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((m) => limpar(m[1])).filter(Boolean);
  const textos = [...semScript.matchAll(/<(?:p|li)\b[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)]
    .map((m) => limpar(m[1])).filter((t) => t.length > 25).slice(0, 150);
  const tabelas = [];
  for (const t of semScript.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const celulas = [...t[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => limpar(c[1]));
    if (celulas.length > 1) tabelas.push(celulas);
  }
  return { url, titulo, links, imagens, titulos, textos, tabelas, assets: [...new Set(assets)] };
}

export function dadosDePaginas(paginas) {
  const comTabela = paginas.find((p) => p.tabelas && p.tabelas.length > 1);
  if (comTabela) return { colunas: comTabela.tabelas[0], linhas: comTabela.tabelas.slice(1, 501) };
  return {
    colunas: ["Texto", "Link"],
    linhas: paginas.flatMap((p) => (p.links || []).slice(0, 80).map((l) => [l.texto, l.href])).slice(0, 1000),
  };
}
