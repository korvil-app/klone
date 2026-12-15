/* K-LONE módulo 07 — links-internos: Lista links internos únicos. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['links-internos'] = {
    descricao: 'Lista links internos únicos',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{links:[...new Map((ctx.dados.linksInternos||[]).map(l=>[l.url,l])).values()]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
