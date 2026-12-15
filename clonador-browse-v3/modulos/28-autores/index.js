/* K-LONE módulo 28 — autores: Autores em metadados e texto. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['autores'] = {
    descricao: 'Autores em metadados e texto',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var m=ctx.dados.metadados||{};return{autor:m.author||m['article:author']||null};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
