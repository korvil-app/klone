// K-MOTOR completo — explorador autônomo nosso dirigindo o Chrome do PC via CDP.
// BFS no mesmo domínio, hover, rolagem infinita, clica botões/menus/abas/modais
// seguros e captura cada tela/estado com o K-PRINT (antes e depois do clique).
// Nunca clica em comprar/pagar/excluir/enviar (ver seguranca.mjs).
import { abrirChrome } from "./cdp.mjs";
import { capturarTela, GravadorVideoKprint } from "./captura-kprint.mjs";
import { extrairHtml, dadosDePaginas } from "./extrator.mjs";
import { GravadorRede } from "./rede.mjs";
import { validarUrl, cliqueSeguro } from "./seguranca.mjs";
import { hash } from "./arquivos.mjs";

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function navegar(cdp, url) {
  const carregou = new Promise((resolve) => {
    const t = setTimeout(resolve, 20000);
    cdp.aoEvento("Page.loadEventFired", () => { clearTimeout(t); resolve(); });
  });
  await cdp.enviar("Page.navigate", { url });
  await carregou;
  await esperar(900);
}

async function rolarTudo(cdp) {
  let anterior = 0;
  for (let i = 0; i < 12; i++) {
    const altura = await cdp.avaliar(
      "window.scrollTo(0, document.body.scrollHeight); document.body.scrollHeight").catch(() => 0);
    await esperar(450);
    if (!altura || altura === anterior) break;
    anterior = altura;
  }
  await cdp.avaliar("window.scrollTo(0,0)").catch(() => {});
}

const COLETAR_CLICAVEIS = `(() => {
  const sel = 'button,[role="button"],[role="tab"],[role="menuitem"],summary,details>summary,.accordion,[data-bs-toggle],[aria-haspopup]';
  const els = [...document.querySelectorAll(sel)].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden';
  }).slice(0, 120);
  return els.map((e, i) => {
    e.setAttribute('data-kmotor', String(i));
    return { i, texto: (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 90) };
  });
})()`;

async function clicar(cdp, i) {
  const ponto = await cdp.avaliar(`(() => {
    const e = document.querySelector('[data-kmotor="${i}"]');
    if (!e) return null;
    e.scrollIntoView({block:'center'});
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
  if (!ponto) return false;
  await esperar(250);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await cdp.enviar("Input.dispatchMouseEvent", {
      type, x: ponto.x, y: ponto.y, button: "left", clickCount: 1,
    }).catch(() => {});
  }
  await esperar(1100);
  return true;
}

export async function explorarComChrome(opcoes, emitir = () => {}) {
  const inicio = validarUrl(opcoes.url);
  const maxPaginas = Math.max(1, Math.min(200, opcoes.maxPaginas || 12));
  const maxCliques = Math.max(0, Math.min(200, opcoes.maxCliques ?? 25));
  const host = new URL(inicio).hostname;
  const arquivos = new Map(), paginas = [], bloqueados = [], rede = new GravadorRede();
  const fila = [inicio], visitadas = new Set();
  const { cdp, fechar } = await abrirChrome({ visivel: !!opcoes.visivel });
  rede.ligarCdp(cdp);
  let video = null;
  try {
    if (opcoes.video) { video = new GravadorVideoKprint(cdp, arquivos); await video.iniciar(); emitir("K-PRINT gravando vídeo das telas…"); }
    while (fila.length && paginas.filter((p) => !p.estado).length < maxPaginas) {
      const url = fila.shift();
      if (visitadas.has(url)) continue;
      visitadas.add(url);
      emitir(`Abrindo: ${url}`);
      try { await navegar(cdp, url); }
      catch (e) { bloqueados.push({ url, motivo: e.message }); continue; }
      await rolarTudo(cdp);
      const html = await cdp.avaliar("document.documentElement.outerHTML").catch(() => "");
      const dados = extrairHtml(html, url);
      const captura = await capturarTela(cdp, arquivos, `pagina-${paginas.length + 1}`);
      paginas.push({ ...dados, html, capturas: captura ? [captura] : [] });
      emitir(`Página capturada: ${dados.titulo} (${dados.links.length} links)`);
      for (const l of dados.links) {
        try {
          const u = new URL(l.href);
          if (u.hostname === host && !visitadas.has(u.href) && !fila.includes(u.href)
              && !/\.(png|jpe?g|gif|svg|pdf|zip|mp4)$/i.test(u.pathname)) fila.push(u.href);
        } catch {}
      }
      // telas ocultas: hover + cliques seguros, capturando cada estado novo
      if (maxCliques > 0) {
        const clicaveis = (await cdp.avaliar(COLETAR_CLICAVEIS).catch(() => []))
          .filter((c) => cliqueSeguro(c.texto)).slice(0, maxCliques);
        emitir(`${clicaveis.length} botões/menus seguros pra testar nesta página.`);
        const hashesVistos = new Set([hash(Buffer.from(html))]);
        for (const c of clicaveis) {
          const antes = await capturarTela(cdp, arquivos, `antes-clique`);
          emitir(`Clicando: “${c.texto || "botão"}”`);
          if (!await clicar(cdp, c.i)) continue;
          const urlDepois = await cdp.avaliar("location.href").catch(() => url);
          const htmlDepois = await cdp.avaliar("document.documentElement.outerHTML").catch(() => "");
          const h = hash(Buffer.from(htmlDepois));
          if (htmlDepois && !hashesVistos.has(h)) {
            hashesVistos.add(h);
            const depois = await capturarTela(cdp, arquivos, `depois-clique`);
            const dadosEstado = extrairHtml(htmlDepois, urlDepois);
            paginas.push({
              ...dadosEstado, html: htmlDepois, estado: true, origemClique: c.texto,
              capturas: [antes, depois].filter(Boolean),
            });
            emitir(`Tela nova descoberta pelo clique “${c.texto}”: ${dadosEstado.titulo}`);
          }
          // fecha modal e volta se navegou pra outra página
          await cdp.enviar("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape" }).catch(() => {});
          await cdp.enviar("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape" }).catch(() => {});
          if (urlDepois !== url) {
            try { if (new URL(urlDepois).hostname === host && !visitadas.has(urlDepois)) fila.push(urlDepois); } catch {}
            await navegar(cdp, url).catch(() => {});
            await cdp.avaliar(COLETAR_CLICAVEIS).catch(() => {});
          }
          await esperar(300);
        }
      }
      emitir("", Math.round((paginas.filter((p) => !p.estado).length / maxPaginas) * 80));
    }
    if (video) emitir(`K-PRINT: vídeo com ${await video.parar()} quadros guardado.`);
  } finally { fechar(); }
  if (!paginas.length) throw new Error("nenhuma página abriu no Chrome (login/captcha/bloqueio?)");
  const mapaAssets = await rede.baixarAssets(arquivos, emitir);
  return { modo: "completo", paginas, arquivos, mapaAssets, bloqueados, rede: rede.resumo(), dados: dadosDePaginas(paginas) };
}
