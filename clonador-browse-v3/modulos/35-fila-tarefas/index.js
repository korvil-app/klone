/* K-LONE módulo 35 — fila-tarefas: Fila de URLs sem repetir. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['fila-tarefas'] = {
    descricao: 'Fila de URLs sem repetir',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var fila=[...new Set(ctx.urls||[])];return{fila,total:fila.length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
