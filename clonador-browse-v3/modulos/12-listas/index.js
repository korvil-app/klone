/* K-LONE módulo 12 — listas: Listas extraídas. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['listas'] = {
    descricao: 'Listas extraídas',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{listas:ctx.dados.listas||[]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
