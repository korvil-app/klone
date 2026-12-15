/* K-LONE módulo 14 — videos: Vídeos e incorporados encontrados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['videos'] = {
    descricao: 'Vídeos e incorporados encontrados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{videos:ctx.dados.videos||[]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
