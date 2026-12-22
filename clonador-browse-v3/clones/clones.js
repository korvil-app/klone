// clones.js — K-LONE (Calone), automação "clones".
// Um clonador-cópia só, que se replica na quantidade necessária: uma réplica
// por página da fila, até o limite de concorrência. Um site só: todas as
// réplicas atacam as páginas dele em paralelo. Vários sites: as réplicas se
// dividem entre os sites e as páginas de cada um, tudo ao mesmo tempo.
// Reaproveita o motor fantasma (../navegacao-fantasma/fantasma.js) para ler
// e extrair a estrutura. Inventário com nomes/links/resumos curtos; não copia
// textos longos, código, logos nem imagens de terceiros. Sem login
// automático, sem enviar formulários, sem chave neste código.
(function (global) {
  "use strict";

  function normalizarUrl(u, base) {
    try {
      var x = new URL(u, base);
      x.hash = "";
      if (!/^https?:$/.test(x.protocol)) return null;
      return x.href;
    } catch (e) { return null; }
  }
  function host(u) { try { return new URL(u).hostname; } catch (e) { return ""; } }
  function ignorar(u) {
    return /\.(png|jpe?g|gif|svg|webp|ico|mp4|mp3|wav|zip|pdf|css|js|json|xml|woff2?|ttf)(\?|$)/i.test(u)
      || /\/(login|signin|sign-in|logout|signup|sign-up|auth|oauth|account|checkout|cart)(\/|$|\?)/i.test(u);
  }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // criarClones({ sites:[url,...], limitePorSite, limiteTotal, concorrencia,
  //   atrasoMs, aoProgresso, fetchFn, analisar })
  // concorrencia: teto de réplicas vivas (padrão 4, seguro p/ moto g15; máx 12).
  function criarClones(opcoes) {
    opcoes = opcoes || {};
    var F = opcoes.fantasma || global.KLONE_FANTASMA;
    if (!F) throw new Error("motor fantasma nao carregado");
    var sites = [];
    (opcoes.sites && opcoes.sites.length ? opcoes.sites : ["https://developers.meta.com/"])
      .forEach(function (s) {
        var u = normalizarUrl(String(s).trim());
        if (u && sites.indexOf(u) < 0) sites.push(u);
      });
    var hosts = {};
    sites.forEach(function (s) { hosts[host(s)] = 1; });
    var limitePorSite = Math.max(1, Math.min(500, opcoes.limitePorSite || 60));
    var limiteTotal = Math.max(1, Math.min(2000, opcoes.limiteTotal || limitePorSite * sites.length));
    var teto = Math.max(1, Math.min(12, opcoes.concorrencia || 4));
    var atraso = opcoes.atrasoMs == null ? 250 : opcoes.atrasoMs;
    var aoProgresso = opcoes.aoProgresso || function () {};
    var analisar = opcoes.analisar || function (lido, url) {
      if (typeof lido === "string") return F.analisarHtml(lido, url);
      return { url: url, titulo: lido.titulo || "", descricao: "", topo: [],
        menuPrincipal: [], lateral: [], titulos: lido.titulos || [], secoes: [],
        cards: [], botoes: [], rodape: [], links: lido.links || [], meta: {},
        viaLeitor: true };
    };

    var fila = [], vistos = {}, paginas = [], erros = [];
    var porHost = {}; // host -> {feitas, fila}
    sites.forEach(function (s) {
      porHost[host(s)] = { feitas: 0, naFila: 0, ativas: 0 };
      if (!vistos[s]) { vistos[s] = 1; fila.push(s); porHost[host(s)].naFila++; }
    });
    // Sementes extras (ex.: áreas do preset Meta) entram na fila do site delas.
    (opcoes.sementes || []).forEach(function (s) {
      var u = normalizarUrl(s);
      if (u && hosts[host(u)] && !vistos[u] && !ignorar(u)) {
        vistos[u] = 1; fila.push(u); porHost[host(u)].naFila++;
      }
    });

    var replicas = []; // {id, estado, url, feitas, erros}
    var ativas = 0, pausado = false, parado = false, rodando = false;
    var terminar = null;

    function totalFeitas() { return paginas.length + erros.length; }
    function podeMais() { return !parado && totalFeitas() + ativas < limiteTotal; }

    function enfileirarLinks(est, urlOrigem) {
      (est.links || []).forEach(function (l) {
        var u = normalizarUrl(l.url, urlOrigem);
        if (!u || vistos[u] || ignorar(u)) return;
        var h = host(u);
        if (!hosts[h]) return; // só páginas dos sites pedidos
        if (porHost[h].feitas + porHost[h].naFila >= limitePorSite) return;
        if (totalFeitas() + fila.length >= limiteTotal) return;
        vistos[u] = 1; fila.push(u); porHost[h].naFila++;
      });
    }

    // A réplica: cópia do mesmo clonador. Nasce quando a fila pede,
    // morre quando não há mais página para ela.
    function novaReplica() {
      var rep = { id: replicas.length + 1, estado: "nascendo", url: "",
        feitas: 0, erros: 0 };
      replicas.push(rep);
      aoProgresso({ tipo: "replica-nasceu", replica: rep.id, replicas: replicas.length,
        fila: fila.length });
      (function trabalhar() {
        if (parado || (totalFeitas() >= limiteTotal)) return encerrar(rep);
        if (pausado) {
          rep.estado = "pausada";
          return espera(300).then(trabalhar);
        }
        var url = null;
        // Pega a primeira da fila cujo site ainda não bateu o limite dele.
        for (var i = 0; i < fila.length; i++) {
          if (porHost[host(fila[i])].feitas + porHost[host(fila[i])].ativas < limitePorSite && totalFeitas() + ativas < limiteTotal) { url = fila.splice(i, 1)[0]; break; }
        }
        if (!url) {
          if (ativas > 0 && fila.length) return espera(120).then(trabalhar);
          if (ativas > 0) return espera(120).then(trabalhar); // espera descobertas
          return encerrar(rep);
        }
        porHost[host(url)].naFila--;
        porHost[host(url)].ativas++;
        ativas++;
        rep.estado = "clonando"; rep.url = url;
        aoProgresso({ tipo: "abrindo", replica: rep.id, url: url,
          feitas: paginas.length, fila: fila.length, ativas: ativas,
          replicas: replicas.length, limite: limiteTotal });
        F.lerPagina(url, opcoes.fetchFn).then(function (lido) {
          var est = analisar(lido, url);
          est.site = host(url);
          paginas.push(est);
          porHost[host(url)].feitas++;
          rep.feitas++;
          enfileirarLinks(est, url);
          aoProgresso({ tipo: "pagina", replica: rep.id, url: url,
            titulo: est.titulo, feitas: paginas.length, fila: fila.length,
            ativas: ativas - 1, replicas: replicas.length, limite: limiteTotal });
          replicarSePrecisar();
        }).catch(function (e) {
          erros.push({ url: url, erro: String(e && e.message || e) });
          porHost[host(url)].feitas++;
          rep.erros++;
          aoProgresso({ tipo: "erro", replica: rep.id, url: url,
            erro: String(e && e.message || e) });
        }).then(function () {
          ativas--; porHost[host(url)].ativas--;
          rep.estado = "livre"; rep.url = "";
          return espera(atraso);
        }).then(trabalhar);
      })();
      return rep;
    }
    function encerrar(rep) {
      rep.estado = "encerrada"; rep.url = "";
      aoProgresso({ tipo: "replica-encerrou", replica: rep.id, feitas: rep.feitas });
      var vivas = replicas.some(function (r) { return r.estado !== "encerrada"; });
      if (!vivas && terminar) { var t = terminar; terminar = null; rodando = false; t(resultado()); }
    }

    // Replicação: fila maior que as réplicas vivas -> nasce cópia nova,
    // até o teto. É assim que a quantidade acompanha páginas/sites.
    function replicarSePrecisar() {
      if (!rodando || parado) return;
      var vivas = replicas.filter(function (r) { return r.estado !== "encerrada"; }).length;
      var quer = Math.min(teto, Math.max(sites.length, fila.length + ativas));
      while (vivas < quer && podeMais()) { novaReplica(); vivas++; }
    }

    function resultado() {
      return {
        inicio: sites.join("  ·  "),
        sites: sites.slice(),
        geradoEm: new Date().toISOString(),
        totalPaginas: paginas.length,
        replicasUsadas: replicas.length,
        porSite: Object.keys(porHost).map(function (h) {
          return { site: h, paginas: porHost[h].feitas };
        }),
        paginas: paginas, erros: erros,
        naoVisitadas: fila.slice(0, 300)
      };
    }

    return {
      iniciar: function () {
        if (rodando) return Promise.resolve(resultado());
        rodando = true; parado = false; pausado = false;
        var promessa = new Promise(function (r) { terminar = r; });
        // Nasce uma réplica por site; o resto replica conforme a fila cresce.
        var iniciais = Math.min(teto, Math.max(1, sites.length));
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
            return { id: r.id, estado: r.estado, url: r.url,
              feitas: r.feitas, erros: r.erros };
          }) };
      },
      resultado: resultado
    };
  }

  var api = { criarClones: criarClones, comandoKod: "K- klone clones konector kai keditor kbd K-" };
  global.KLONE_CLONES = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
