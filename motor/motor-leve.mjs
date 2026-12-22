// K-MOTOR leve — Node puro (fetch + extrator nosso), sem instalar navegador.
// Para site público/estático. Não clica nem roda o JavaScript do site:
// esse é o modo completo (CDP no Chrome do PC).
import { extrairHtml, dadosDePaginas } from "./extrator.mjs";
import { baixarAsset } from "./arquivos.mjs";
import { GravadorRede } from "./rede.mjs";
import { validarUrl } from "./seguranca.mjs";

const CABECALHO = { "user-agent": "K-MOTOR/KORVIL (clonador do dono do site ou conteudo publico)" };

export async function explorarLeve(opcoes, emitir = () => {}) {
  const inicio = validarUrl(opcoes.url);
  const maxPaginas = Math.max(1, Math.min(200, opcoes.maxPaginas || 12));
  const host = new URL(inicio).hostname;
  const fila = [inicio], visitadas = new Set(), paginas = [], bloqueados = [];
  const arquivos = new Map(), rede = new GravadorRede();

  // sitemap ajuda a descobrir páginas que não estão linkadas na home
  if (maxPaginas > 1) {
    try {
      const sm = await (await fetch(new URL("/sitemap.xml", inicio), { headers: CABECALHO })).text();
      for (const m of sm.matchAll(/<loc>(https?:[^<]+)<\/loc>/g)) {
        try { if (new URL(m[1]).hostname === host && !fila.includes(m[1])) fila.push(m[1]); } catch {}
      }
      if (fila.length > 1) emitir(`Sitemap: ${fila.length} páginas descobertas.`);
    } catch {}
  }

  while (fila.length && paginas.length < maxPaginas) {
    const url = fila.shift();
    if (visitadas.has(url)) continue;
    visitadas.add(url);
    emitir(`Lendo ${paginas.length + 1}/${maxPaginas}: ${url}`);
    try {
      const r = await fetch(url, { headers: CABECALHO, redirect: "follow" });
      rede.registrar({ url, status: r.status, tipo: r.headers.get("content-type") || "" });
      if (!r.ok) { bloqueados.push({ url, motivo: "HTTP " + r.status }); continue; }
      const html = await r.text();
      const dados = extrairHtml(html, url);
      paginas.push({ ...dados, html, capturas: [] });
      for (const a of [...dados.assets, ...dados.imagens.map((i) => i.src)]) rede.urlsAssets.add(a);
      if (maxPaginas > 1) for (const l of dados.links) {
        try {
          const u = new URL(l.href);
          if (u.hostname === host && !visitadas.has(u.href) && !fila.includes(u.href)
              && !/\.(png|jpe?g|gif|svg|pdf|zip|mp4)$/i.test(u.pathname)) fila.push(u.href);
        } catch {}
      }
    } catch (e) { bloqueados.push({ url, motivo: e.message }); }
    emitir("", Math.round((paginas.length / maxPaginas) * 80));
  }
  if (!paginas.length) throw new Error("nenhuma página pôde ser lida (site bloqueou ou link errado)");
  const mapaAssets = await rede.baixarAssets(arquivos, emitir);
  return { modo: "leve", paginas, arquivos, mapaAssets, bloqueados, rede: rede.resumo(), dados: dadosDePaginas(paginas) };
}
