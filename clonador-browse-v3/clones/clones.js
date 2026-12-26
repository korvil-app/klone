// clones.js — K-LONE, automacao "clones". Arquivo unico do clone,
// melhorado (V142): o proprio clone se replica sem limite, uma
// replica por pagina, todas em paralelo, instantaneo, sem atraso.
// Nao cria arquivos dos clones: resultado fica na memoria e e
// distribuido para as IAs donas. So replica este mesmo arquivo,
// melhorando ele. Reaproveita o motor fantasma
// (../navegacao-fantasma/fantasma.js) quando carregado; sem ele,
// usa fetch direto + extracao leve da estrutura. Inventario com
// nomes/links/resumos curtos; nao copia textos longos, codigo,
// logos nem imagens de terceiros. Sem login automatico, sem
// enviar formularios, sem chave neste codigo.
(function (global) {
  "use strict";
  function normalizarUrl(u, base) {
    try {
      var x = new URL(u, base);
      x.hash = "";
      if (!/^https?:$/.test(x.protocol)) return null;
      if (x.username || x.password) return null;
      return x.href;
    } catch (e) { return null; }
  }
  function host(u) { try { return new URL(u).hostname; } catch (e) { return ""; } }
  function ignorar(u) {
    return /\.(png|jpe?g|gif|svg|webp|ico|mp4|mp3|wav|zip|pdf|css|js|json|xml|woff2?|ttf)(\?|$)/i.test(u)
      || /\/(login|signin|sign-in|logout|signup|sign-up|auth|oauth|account|checkout|cart|pagamento)(\/|$|\?)/i.test(u);
  }
  function analisarHtmlLeve(html, url) {
    function todos(re, max) {
      var out = [], m;
      while ((m = re.exec(html)) !== null && out.length < max)
        out.push(m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 100));
      return out.filter(Boolean);
    }
    var links = [], m, reLink = /<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    while ((m = reLink.exec(html)) !== null && links.length < 1000) {
      var destino = normalizarUrl(m[1], url);
      if (destino) links.push({ url: destino,
        rotulo: m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) });
    }
    return { url: url,
      titulo: ((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || "").trim().slice(0, 120),
      titulos: todos(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi, 60),
      botoes: todos(/<button[^>]*>([\s\S]*?)<\/button>/gi, 60),
      links: links, secoes: (html.match(/<(section|article|header|footer|nav|main)[\s>]/gi) || []).length };
  }
  // criarClones({ sites:[url,...], limitePorSite, limiteTotal,
  //   concorrencia, aoProgresso, fetchFn, analisar, fantasma })
  // Sem limite por padrao: replicas nascem na quantidade das
  // paginas, todas ao mesmo tempo. Limite so se ele pedir.
  function criarClones(opcoes) {
    opcoes = opcoes || {};
    var F = opcoes.fantasma || global.KLONE_FANTASMA || null;
    var sites = [];
    (opcoes.sites && opcoes.sites.length ? opcoes.sites : ["https://developers.meta.com/"])
      .forEach(function (s) {
        var u = normalizarUrl(String(s).trim());
        if (u && sites.indexOf(u) < 0) sites.push(u);
      });
    var hosts = {};
    sites.forEach(function (s) { hosts[host(s)] = 1; });
    var limitePorSite = opcoes.limitePorSite || Infinity;
    var limiteTotal = opcoes.limiteTotal || Infinity;
    var teto = opcoes.concorrencia || Infinity;
    var aoProgresso = opcoes.aoProgresso || function () {};
    var analisar = opcoes.analisar || function (lido, url) {
      if (typeof lido === "string")
        return F && F.analisarHtml ? F.analisarHtml(lido, url) : analisarHtmlLeve(lido, url);
      return { url: url, titulo: lido.titulo || "", titulos: lido.titulos || [],
        botoes: lido.botoes || [], links: lido.links || [], viaLeitor: true };
    };
    function lerPagina(url) {
      if (F && F.lerPagina) return F.lerPagina(url, opcoes.fetchFn);
      var buscar = opcoes.fetchFn || function (u) {
        return fetch(u, { credentials: "omit" }).then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.text();
        });
      };
      return Promise.resolve(buscar(url));
    }
    var fila = [], vistos = {}, paginas = [], erros = [], porHost = {};
    sites.forEach(function (s) {
      porHost[host(s)] = { feitas: 0, naFila: 0, ativas: 0 };
      if (!vistos[s]) { vistos[s] = 1; fila.push(s); porHost[host(s)].naFila++; }
    });
    (opcoes.sementes || []).forEach(function (s) {
      var u = normalizarUrl(s);
      if (u && hosts[host(u)] && !vistos[u] && !ignorar(u)) {
        vistos[u] = 1; fila.push(u); porHost[host(u)].naFila++;
      }
    });
    var replicas = [], ativas = 0, pausado = false, parado = false, rodando = false;
    var terminar = null;
    function totalFeitas() { return paginas.length + erros.length; }
    function podeMais() { return !parado && totalFeitas() + ativas < limiteTotal; }
    function enfileirarLinks(est, urlOrigem) {
      (est.links || []).forEach(function (l) {
        var u = normalizarUrl(l.url, urlOrigem);
        if (!u || vistos[u] || ignorar(u)) return;
        var h = host(u);
        if (!hosts[h]) return;
        if (porHost[h].feitas + porHost[h].naFila + porHost[h].ativas >= limitePorSite) return;
        if (totalFeitas() + fila.length + ativas >= limiteTotal) return;
        vistos[u] = 1; fila.push(u); porHost[h].naFila++;
      });
    }
    function novaReplica() {
      var rep = { id: replicas.length + 1, estado: "nascendo", url: "", feitas: 0, erros: 0 };
      replicas.push(rep);
      aoProgresso({ tipo: "replica-nasceu", replica: rep.id, replicas: replicas.length, fila: fila.length });
      (function trabalhar() {
        if (parado || totalFeitas() >= limiteTotal) return encerrar(rep);
        if (pausado) {
          rep.estado = "pausada";
          return new Promise(function (r) { setTimeout(r, 120); }).then(trabalhar);
        }
        var url = null;
        for (var i = 0; i < fila.length; i++) {
          if (porHost[host(fila[i])].feitas + porHost[host(fila[i])].ativas < limitePorSite
              && totalFeitas() + ativas < limiteTotal) { url = fila.splice(i, 1)[0]; break; }
        }
        if (!url) {
          if (ativas > 0) return new Promise(function (r) { setTimeout(r, 30); }).then(trabalhar);
          return encerrar(rep);
        }
        porHost[host(url)].naFila--; porHost[host(url)].ativas++; ativas++;
        rep.estado = "clonando"; rep.url = url;
        aoProgresso({ tipo: "abrindo", replica: rep.id, url: url, feitas: paginas.length,
          fila: fila.length, ativas: ativas, replicas: replicas.length });
        lerPagina(url).then(function (lido) {
          var est = analisar(lido, url);
          est.site = host(url);
          paginas.push(est); porHost[host(url)].feitas++; rep.feitas++;
          enfileirarLinks(est, url);
          aoProgresso({ tipo: "pagina", replica: rep.id, url: url, titulo: est.titulo,
            feitas: paginas.length, fila: fila.length, replicas: replicas.length });
          replicarSePrecisar();
        }).catch(function (e) {
          erros.push({ url: url, erro: String(e && e.message || e) });
          porHost[host(url)].feitas++; rep.erros++;
          aoProgresso({ tipo: "erro", replica: rep.id, url: url, erro: String(e && e.message || e) });
        }).then(function () {
          ativas--; porHost[host(url)].ativas--;
          rep.estado = "livre"; rep.url = "";
          trabalhar(); // instantaneo, sem atraso
        });
      })();
      return rep;
    }
    function encerrar(rep) {
      rep.estado = "encerrada"; rep.url = "";
      aoProgresso({ tipo: "replica-encerrou", replica: rep.id, feitas: rep.feitas });
      var vivas = replicas.some(function (r) { return r.estado !== "encerrada"; });
      if (!vivas && terminar) { var t = terminar; terminar = null; rodando = false; t(resultado()); }
    }
    function replicarSePrecisar() {
      if (!rodando || parado) return;
      var vivas = replicas.filter(function (r) { return r.estado !== "encerrada"; }).length;
      var quer = Math.min(teto, fila.length + ativas);
      while (vivas < quer && podeMais()) { novaReplica(); vivas++; }
    }
    function resultado() {
      return { inicio: sites.join("  ·  "), sites: sites.slice(),
        geradoEm: new Date().toISOString(), totalPaginas: paginas.length,
        replicasUsadas: replicas.length, arquivosCriados: 0,
        porSite: Object.keys(porHost).map(function (h) {
          return { site: h, paginas: porHost[h].feitas }; }),
        paginas: paginas, erros: erros, naoVisitadas: fila.slice(0, 300) };
    }
    return {
      iniciar: function () {
        if (rodando) return Promise.resolve(resultado());
        rodando = true; parado = false; pausado = false;
        var promessa = new Promise(function (r) { terminar = r; });
        var iniciais = Math.min(teto, Math.max(1, fila.length));
        for (var i = 0; i < iniciais; i++) novaReplica();
        replicarSePrecisar();
        return promessa;
      },
      pausar: function () { pausado = true; },
      retomar: function () { pausado = false; },
      parar: function () { parado = true; pausado = false; },
      estado: function () {
        return { rodando: rodando, pausado: pausado, feitas: paginas.length,
          fila: fila.length, ativas: ativas, erros: erros.length,
          replicas: replicas.map(function (r) {
            return { id: r.id, estado: r.estado, url: r.url, feitas: r.feitas, erros: r.erros };
          }) };
      },
      resultado: resultado
    };
  }
  var api = { criarClones: criarClones, comandoKod: "K- klone clones konector kai keditor kbd K-" };
  global.KLONE_CLONES = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
