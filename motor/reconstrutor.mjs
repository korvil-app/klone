// K-MOTOR — reconstrutor: monta o clone navegável (index + páginas + dados + mapa)
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { nomeSeguro, reescreverHtml, criarZip } from "./arquivos.mjs";
import { relatorioHtml, relatorioJson } from "./relatorio.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function montarClone({ nome, url, resultado }) {
  const slug = nomeSeguro(nome || new URL(url).hostname);
  const arquivos = new Map(resultado.arquivos);
  const lista = resultado.paginas.map((p, i) => {
    const caminho = `paginas/pagina-${i + 1}.html`;
    const html = reescreverHtml(p.html || `<h1>${esc(p.titulo)}</h1>`, resultado.mapaAssets || new Map());
    arquivos.set(caminho, html);
    return { caminho, url: p.url, titulo: p.titulo, estado: !!p.estado,
             origemClique: p.origemClique || "", capturas: p.capturas || [] };
  });
  const cartoes = lista.map((p) => `<a class="card" href="${p.caminho}">
    ${p.capturas[0] ? `<img src="${p.capturas[0]}" alt="">` : ""}
    <b>${esc(p.titulo)}</b><small>${esc(p.url)}${p.estado ? " · tela aberta pelo clique “" + esc(p.origemClique) + "”" : ""}</small></a>`).join("");
  arquivos.set("index.html", `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(nome)} — clone K-LONE</title>
<style>body{font-family:system-ui;background:#0a0518;color:#f4f0ff;margin:0;padding:20px}
h1{color:#c084fc}.grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.card{display:block;background:#180d2e;border:1px solid #3b2166;border-radius:16px;padding:14px;color:#fff;text-decoration:none}
.card img{width:100%;border-radius:10px;margin-bottom:8px}small{color:#b9a8d9;display:block;word-break:break-all}
a{color:#22d3ee}</style></head><body>
<h1>${esc(nome)}</h1><p>Clone recriado pelo <b>K-LONE</b> com o <b>K-MOTOR próprio</b> (modo ${esc(resultado.modo)}), capturas do <b>K-PRINT</b>.</p>
<p><a href="dados.json">dados.json</a> · <a href="mapa.json">mapa.json</a> · <a href="relatorio.html">relatório</a></p>
<div class="grade">${cartoes}</div></body></html>`);
  arquivos.set("dados.json", JSON.stringify(resultado.dados, null, 2));
  arquivos.set("mapa.json", JSON.stringify({
    nome, origem: url, modo: resultado.modo, criadoEm: new Date().toISOString(),
    paginas: lista, rede: resultado.rede, bloqueados: resultado.bloqueados,
  }, null, 2));
  arquivos.set("relatorio.json", JSON.stringify(relatorioJson({ nome, url, resultado }), null, 2));
  arquivos.set("relatorio.html", relatorioHtml({ nome, url, resultado }));
  return { slug, arquivos, lista };
}

export function gravarClone(pastaBase, montado) {
  const destino = join(pastaBase, montado.slug);
  for (const [caminho, conteudo] of montado.arquivos) {
    const completo = join(destino, caminho);
    mkdirSync(dirname(completo), { recursive: true });
    writeFileSync(completo, conteudo);
  }
  return destino;
}

export function zipDoClone(montado) {
  const comPasta = new Map([...montado.arquivos].map(([c, v]) => [`${montado.slug}/${c}`, v]));
  return criarZip(comPasta);
}
