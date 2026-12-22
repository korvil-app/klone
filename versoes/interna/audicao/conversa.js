// K-LONE interna — ouvidos do Corpo Universal. Audicao aqui,
// interpretacao DENTRO da audicao. Mapa conferido: nao ha cabelo no
// Corpo Universal; ouvidos = K-LONE, boca/voz = K-ONVERSA.
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  raiz.KorvilAudicao = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  var NOMES = ["konversa","kai","alfa","korvil","klone","kbd","ktp","kod"];
  function limpo(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  // Interpretacao dentro da audicao: nome chamado, comando, confianca.
  function interpretar(texto, confianca) {
    var t = limpo(texto);
    var nome = NOMES.filter(function(n){ return t.indexOf(n) >= 0; })[0] || null;
    return { texto: texto, nomeChamado: nome, chamou: !!nome,
      comando: nome ? texto.slice(limpo(texto).indexOf(nome) + nome.length).trim() : texto,
      confianca: typeof confianca === "number" ? confianca : null,
      precisaConfirmar: typeof confianca === "number" && confianca < 0.6 };
  }
  // Ouvir no navegador pt-BR quando houver; sem suporte, texto digitado.
  function ouvir(aoOuvir, aoErrar) {
    var Rec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!Rec) { if (aoErrar) aoErrar("sem reconhecimento de voz neste navegador"); return null; }
    var rec = new Rec();
    rec.lang = "pt-BR"; rec.interimResults = true; rec.continuous = true;
    rec.onresult = function(e){
      var r = e.results[e.results.length - 1];
      aoOuvir(interpretar(r[0].transcript, r[0].confidence), r.isFinal);
    };
    rec.onerror = function(e){ if (aoErrar) aoErrar(e.error); };
    rec.start();
    return { parar: function(){ rec.stop(); } };
  }
  return { parte: "ouvidos", dono: "klone", interpretar: interpretar, ouvir: ouvir };
});
