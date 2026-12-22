// fantasma.js — K-LONE (Calone) navegação fantasma.
// Reproduz a clonagem feita no developers.meta.com: a máquina navega sozinha
// clicando/seguindo menus, laterais e links do mesmo domínio, do topo ao
// rodapé, sem a pessoa precisar clicar. Inventaria nomes de tecnologias,
// seções, menus, cards e links; gera HTML único navegável, inventário
// JSON/Markdown e ZIP. Não copia textos longos, código, logos nem imagens
// de terceiros por padrão: nomes, links e resumos curtos.
// Sem login automático, sem enviar formulários. Browse AI é ponte opcional
// configurável: nenhuma chave fica neste código nem no repositório; chave só
// em segredo/cofre, informada em tempo de uso pela ponte do konector.
(function (global) {
  "use strict";

  var PRESETS = {
    "developers.meta.com": {
      nome: "Meta for Developers",
      inicio: "https://developers.meta.com/",
      limitePadrao: 60,
      areas: [
        "AI", "AI Glasses", "Wearables", "VR", "Horizon",
        "Social technologies", "Resources", "Success stories",
        "Blog", "Latest news", "Meta Connect 2026", "Newsletter"
      ],
      sementes: [
        "https://developers.meta.com/",
        "https://developers.meta.com/ai/",
        "https://developers.meta.com/wearables/",
        "https://developers.meta.com/vr/",
        "https://developers.meta.com/horizon/",
        "https://developers.meta.com/social-technologies/",
        "https://developers.meta.com/resources/",
        "https://developers.meta.com/resources/blog/"
      ]
    }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function limpo(s, max) {
    s = String(s || "").replace(/\s+/g, " ").trim();
    return max && s.length > max ? s.slice(0, max - 1) + "…" : s;
  }
  function normalizarUrl(u, base) {
    try {
      var x = new URL(u, base);
      x.hash = "";
      if (!/^https?:$/.test(x.protocol)) return null;
      return x.href;
    } catch (e) { return null; }
  }
  function mesmoDominio(u, origem) {
    try { return new URL(u).hostname === new URL(origem).hostname; }
    catch (e) { return false; }
  }
  function ignorar(u) {
    return /\.(png|jpe?g|gif|svg|webp|ico|mp4|mp3|wav|zip|pdf|css|js|json|xml|woff2?|ttf)(\?|$)/i.test(u)
      || /\/(login|signin|sign-in|logout|signup|sign-up|auth|oauth|account|checkout|cart)(\/|$|\?)/i.test(u);
  }

  // Extrai a estrutura de uma página já lida (DOM). Só nomes/títulos/links.
  function extrairEstrutura(doc, url) {
    function textos(sel, max) {
      var vistos = {}, out = [];
      doc.querySelectorAll(sel).forEach(function (el) {
        var t = limpo(el.textContent, 160);
        if (t && !vistos[t]) { vistos[t] = 1; out.push(t); }
      });
      return out.slice(0, max || 80);
    }
    function linksDe(sel, max) {
      var vistos = {}, out = [];
      doc.querySelectorAll(sel).forEach(function (a) {
        var href = normalizarUrl(a.getAttribute("href"), url);
        if (!href || vistos[href]) return;
        vistos[href] = 1;
        out.push({ texto: limpo(a.textContent, 120) || href, url: href });
      });
      return out.slice(0, max || 200);
    }
    var meta = {};
    doc.querySelectorAll("meta[name],meta[property]").forEach(function (m) {
      var k = m.getAttribute("name") || m.getAttribute("property");
      if (k && /^(description|og:title|og:description|og:type)$/.test(k))
        meta[k] = limpo(m.getAttribute("content"), 240);
    });
    return {
      url: url,
      titulo: limpo(doc.title, 200),
      descricao: meta.description || meta["og:description"] || "",
      topo: textos("header h1,header h2,[role=banner] h1,[role=banner] h2", 10),
      menuPrincipal: linksDe("header a[href],nav a[href],[role=navigation] a[href]", 120),
      lateral: linksDe("aside a[href],[class*=sidebar] a[href],[class*=side-nav] a[href]", 160),
      titulos: textos("h1,h2,h3", 120),
      secoes: textos("section h2,section h3,[class*=section] h2", 80),
      cards: textos("[class*=card] h2,[class*=card] h3,[class*=card] h4,article h2,article h3", 120),
      botoes: textos("button,[role=button],a[class*=btn],a[class*=button]", 60),
      rodape: linksDe("footer a[href],[role=contentinfo] a[href]", 120),
      links: linksDe("a[href]", 400),
      meta: meta
    };
  }

  function analisarHtml(html, url) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    return extrairEstrutura(doc, url);
  }

  // Lê uma página pública. Se CORS bloquear, tenta o leitor público; se
  // falhar, devolve erro honesto, sem inventar conteúdo.
  function lerPagina(url, fetchFn) {
    var f = fetchFn || global.fetch;
    return f(url, { credentials: "omit", redirect: "follow" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .catch(function () {
        return f("https://r.jina.ai/" + url, { credentials: "omit" })
          .then(function (r) {
            if (!r.ok) throw new Error("leitor HTTP " + r.status);
            return r.text();
          })
          .then(function (texto) {
            // Leitor devolve texto/markdown: vira página mínima p/ estrutura.
            var linhas = texto.split("\n");
            var titulo = limpo((linhas.find(function (l) { return /^#\s/.test(l); }) || "").replace(/^#\s*/, ""), 200);
            var links = [];
            texto.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, function (_, t, u) {
              links.push({ texto: limpo(t, 120), url: u }); return _;
            });
            var titulos = linhas.filter(function (l) { return /^#{1,3}\s/.test(l); })
              .map(function (l) { return limpo(l.replace(/^#+\s*/, ""), 160); }).slice(0, 120);
            return { viaLeitor: true, titulo: titulo, titulos: titulos, links: links };
          });
      });
  }

  // Navegação fantasma: fila BFS same-origin, limite, pausa/retomar/parar.
  function criarVarredura(opcoes) {
    opcoes = opcoes || {};
    var inicio = normalizarUrl(opcoes.inicio || "https://developers.meta.com/");
    var limite = Math.max(1, Math.min(500, opcoes.limite || 60));
    var atraso = opcoes.atrasoMs == null ? 350 : opcoes.atrasoMs;
    var aoProgresso = opcoes.aoProgresso || function () {};
    var fila = [], vistos = {}, paginas = [], erros = [];
    var pausado = false, parado = false, rodando = false;
    (opcoes.sementes && opcoes.sementes.length ? opcoes.sementes : [inicio]).forEach(function (s) {
      var u = normalizarUrl(s, inicio);
      if (u && !vistos[u]) { vistos[u] = 1; fila.push(u); }
    });

    function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    function passo() {
      if (parado || !fila.length || paginas.length + erros.length >= limite) {
        rodando = false;
        aoProgresso({ tipo: "fim", paginas: paginas, erros: erros, fila: fila.length });
        return Promise.resolve(resultado());
      }
      if (pausado) {
        aoProgresso({ tipo: "pausado", feitas: paginas.length, fila: fila.length });
        return espera(400).then(passo);
      }
      var url = fila.shift();
      aoProgresso({ tipo: "abrindo", url: url, feitas: paginas.length, fila: fila.length, limite: limite });
      return lerPagina(url, opcoes.fetchFn).then(function (lido) {
        var est;
        if (typeof lido === "string") est = analisarHtml(lido, url);
        else {
          est = { url: url, titulo: lido.titulo || "", descricao: "", topo: [],
            menuPrincipal: [], lateral: [], titulos: lido.titulos || [], secoes: [],
            cards: [], botoes: [], rodape: [], links: lido.links || [], meta: {}, viaLeitor: true };
        }
        paginas.push(est);
        est.links.forEach(function (l) {
          var u = normalizarUrl(l.url, url);
          if (u && !vistos[u] && mesmoDominio(u, inicio) && !ignorar(u)
              && paginas.length + fila.length < limite * 3) {
            vistos[u] = 1; fila.push(u);
          }
        });
        aoProgresso({ tipo: "pagina", url: url, titulo: est.titulo,
          feitas: paginas.length, fila: fila.length, limite: limite });
      }).catch(function (e) {
        erros.push({ url: url, erro: String(e && e.message || e) });
        aoProgresso({ tipo: "erro", url: url, erro: String(e && e.message || e) });
      }).then(function () { return espera(atraso); }).then(passo);
    }

    function resultado() {
      return { inicio: inicio, geradoEm: new Date().toISOString(),
        totalPaginas: paginas.length, paginas: paginas, erros: erros,
        naoVisitadas: fila.slice(0, 200) };
    }

    return {
      iniciar: function () {
        if (rodando) return Promise.resolve(resultado());
        rodando = true; parado = false; pausado = false;
        return passo();
      },
      pausar: function () { pausado = true; },
      retomar: function () { pausado = false; },
      parar: function () { parado = true; pausado = false; },
      estado: function () {
        return { rodando: rodando, pausado: pausado, feitas: paginas.length,
          fila: fila.length, erros: erros.length, limite: limite };
      },
      resultado: resultado
    };
  }

  function inventarioMarkdown(inv) {
    var L = ["# Inventário — " + inv.inicio, "",
      "Gerado pelo K-LONE (navegação fantasma) em " + inv.geradoEm + ".",
      "Páginas varridas: " + inv.totalPaginas + " · Erros: " + inv.erros.length, ""];
    inv.paginas.forEach(function (p, i) {
      L.push("## " + (i + 1) + ". " + (p.titulo || p.url), "", "- URL: " + p.url);
      if (p.descricao) L.push("- Descrição: " + p.descricao);
      [["Menu principal", p.menuPrincipal], ["Lateral", p.lateral], ["Rodapé", p.rodape]]
        .forEach(function (par) {
          if (par[1] && par[1].length) {
            L.push("", "### " + par[0]);
            par[1].forEach(function (l) { L.push("- [" + l.texto + "](" + l.url + ")"); });
          }
        });
      [["Títulos", p.titulos], ["Seções", p.secoes], ["Cards", p.cards], ["Botões", p.botoes]]
        .forEach(function (par) {
          if (par[1] && par[1].length) {
            L.push("", "### " + par[0]);
            par[1].forEach(function (t) { L.push("- " + t); });
          }
        });
      L.push("");
    });
    if (inv.erros.length) {
      L.push("## Não abriu", "");
      inv.erros.forEach(function (e) { L.push("- " + e.url + " — " + e.erro); });
    }
    if (inv.naoVisitadas.length) {
      L.push("", "## Ficou na fila (limite)", "");
      inv.naoVisitadas.forEach(function (u) { L.push("- " + u); });
    }
    return L.join("\n");
  }

  // HTML único navegável do inventário, com baixar/copiar visíveis.
  function gerarHtmlNavegavel(inv) {
    var itens = inv.paginas.map(function (p, i) {
      function listaLinks(arr) {
        if (!arr || !arr.length) return "";
        return "<ul>" + arr.map(function (l) {
          return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener">'
            + esc(l.texto) + "</a></li>";
        }).join("") + "</ul>";
      }
      function listaTextos(arr) {
        if (!arr || !arr.length) return "";
        return "<ul>" + arr.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
      }
      return '<section id="p' + i + '"><h2>' + (i + 1) + ". " + esc(p.titulo || p.url) + "</h2>"
        + '<p><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.url) + "</a></p>"
        + (p.descricao ? "<p>" + esc(p.descricao) + "</p>" : "")
        + (p.menuPrincipal.length ? "<h3>Menu principal</h3>" + listaLinks(p.menuPrincipal) : "")
        + (p.lateral.length ? "<h3>Lateral</h3>" + listaLinks(p.lateral) : "")
        + (p.titulos.length ? "<h3>Títulos</h3>" + listaTextos(p.titulos) : "")
        + (p.cards.length ? "<h3>Cards</h3>" + listaTextos(p.cards) : "")
        + (p.rodape.length ? "<h3>Rodapé</h3>" + listaLinks(p.rodape) : "")
        + "</section>";
    }).join("\n");
    var menu = inv.paginas.map(function (p, i) {
      return '<a href="#p' + i + '">' + esc(p.titulo || p.url) + "</a>";
    }).join("");
    return "<!DOCTYPE html>\n<html lang=\"pt-BR\"><head><meta charset=\"utf-8\">"
      + "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
      + "<title>Clone K-LONE — " + esc(inv.inicio) + "</title><style>"
      + "body{font-family:system-ui;background:#050b14;color:#e8f4ff;margin:0;display:flex}"
      + "nav{position:sticky;top:0;height:100vh;overflow:auto;width:280px;max-width:70vw;padding:16px;background:#081426}"
      + "nav a{display:block;color:#19b7ff;padding:6px 0;text-decoration:none}"
      + "main{flex:1;padding:20px;min-width:0}section{border-bottom:1px solid #19b7ff44;padding:16px 0}"
      + "a{color:#19b7ff}button{background:#19b7ff;border:0;border-radius:10px;padding:10px 14px;margin:4px;cursor:pointer}"
      + "@media(max-width:700px){body{flex-direction:column}nav{width:auto;height:auto;position:static}}"
      + "</style></head><body><nav><strong>K-LONE — clone</strong>"
      + "<p>" + esc(inv.inicio) + "<br>" + inv.totalPaginas + " páginas</p>"
      + '<button onclick="baixar()">Baixar arquivo completo</button>'
      + '<button onclick="copiar()">Copiar código completo</button>'
      + '<input id="busca" placeholder="Buscar" style="width:100%;padding:8px;margin:8px 0" oninput="buscar(this.value)">'
      + menu + "</nav><main>" + itens + "</main><script>"
      + "function baixar(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!DOCTYPE html>\\n'+document.documentElement.outerHTML],{type:'text/html'}));a.download='clone-klone.html';a.click();}"
      + "function copiar(){navigator.clipboard.writeText('<!DOCTYPE html>\\n'+document.documentElement.outerHTML);}"
      + "function buscar(q){q=q.toLowerCase();document.querySelectorAll('main section').forEach(function(s){s.style.display=s.textContent.toLowerCase().includes(q)?'':'none';});}"
      + "<\/script></body></html>";
  }

  // ZIP store + CRC32, sem biblioteca (igual ao core do clonador v3).
  var CRC_TABELA = null;
  function crc32(bytes) {
    if (!CRC_TABELA) {
      CRC_TABELA = [];
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        CRC_TABELA[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++)
      crc = CRC_TABELA[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function gerarZip(arquivos) { // [{nome, conteudo(string)}] -> Blob/Uint8Array
    var enc = new TextEncoder(), partes = [], central = [], offset = 0;
    arquivos.forEach(function (a) {
      var nome = enc.encode(a.nome), dados = enc.encode(a.conteudo), crc = crc32(dados);
      var cab = new DataView(new ArrayBuffer(30));
      cab.setUint32(0, 0x04034b50, true); cab.setUint16(4, 20, true);
      cab.setUint16(8, 0, true); cab.setUint32(14, crc, true);
      cab.setUint32(18, dados.length, true); cab.setUint32(22, dados.length, true);
      cab.setUint16(26, nome.length, true);
      partes.push(new Uint8Array(cab.buffer), nome, dados);
      var cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true);
      cen.setUint16(6, 20, true); cen.setUint32(16, crc, true);
      cen.setUint32(20, dados.length, true); cen.setUint32(24, dados.length, true);
      cen.setUint16(28, nome.length, true); cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), nome);
      offset += 30 + nome.length + dados.length;
    });
    var tamCentral = central.reduce(function (s, p) { return s + p.length; }, 0);
    var fim = new DataView(new ArrayBuffer(22));
    fim.setUint32(0, 0x06054b50, true);
    fim.setUint16(8, arquivos.length, true); fim.setUint16(10, arquivos.length, true);
    fim.setUint32(12, tamCentral, true); fim.setUint32(16, offset, true);
    var tudo = partes.concat(central, [new Uint8Array(fim.buffer)]);
    if (typeof Blob !== "undefined") return new Blob(tudo, { type: "application/zip" });
    var total = tudo.reduce(function (s, p) { return s + p.length; }, 0);
    var out = new Uint8Array(total), pos = 0;
    tudo.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  function arquivosDoClone(inv) {
    return [
      { nome: "clone-klone.html", conteudo: gerarHtmlNavegavel(inv) },
      { nome: "inventario.json", conteudo: JSON.stringify(inv, null, 2) },
      { nome: "inventario.md", conteudo: inventarioMarkdown(inv) }
    ];
  }

  // Ponte Browse AI opcional: só configuração. Sem chave aqui; a chamada real
  // passa pelo konector/cofre do KORVIL, nunca com chave no repositório.
  var BROWSE_AI = {
    ativo: false,
    endpointMcp: "https://mcp.browse.ai/mcp",
    observacao: "Ativar só com autorização do KORVIL; credencial só em segredo/cofre."
  };

  var api = {
    PRESETS: PRESETS, BROWSE_AI: BROWSE_AI,
    extrairEstrutura: extrairEstrutura, analisarHtml: analisarHtml,
    lerPagina: lerPagina, criarVarredura: criarVarredura,
    inventarioMarkdown: inventarioMarkdown,
    gerarHtmlNavegavel: gerarHtmlNavegavel,
    gerarZip: gerarZip, arquivosDoClone: arquivosDoClone,
    comandoKod: "K- klone konector kai keditor kbd konversa forja K-"
  };
  global.KLONE_FANTASMA = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
