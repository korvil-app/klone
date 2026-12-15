/* K-LONE módulo 29 — categorias: Categorias por palavras dos títulos. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['categorias'] = {
    descricao: 'Categorias por palavras dos títulos',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var freq={};(ctx.dados.titulos||[]).forEach(t=>t.texto.toLowerCase().split(/\W+/).filter(p=>p.length>4).forEach(p=>freq[p]=(freq[p]||0)+1));return{categorias:Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,15)};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
