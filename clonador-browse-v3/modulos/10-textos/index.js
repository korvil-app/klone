/* K-LONE módulo 10 — textos: Textos principais deduplicados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['textos'] = {
    descricao: 'Textos principais deduplicados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{textos:[...new Set(ctx.dados.textos||[])]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
