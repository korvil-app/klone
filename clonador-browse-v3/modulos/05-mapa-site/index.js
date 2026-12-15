/* K-LONE módulo 05 — mapa-site: Mapa de links internos por caminho. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['mapa-site'] = {
    descricao: 'Mapa de links internos por caminho',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var mapa={};(ctx.dados.linksInternos||[]).forEach(l=>{try{var p=new URL(l.url).pathname;mapa[p]=(mapa[p]||0)+1;}catch(e){}});return{mapa};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
