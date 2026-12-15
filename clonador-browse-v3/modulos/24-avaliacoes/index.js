/* K-LONE módulo 24 — avaliacoes: Avaliações e notas no texto. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['avaliacoes'] = {
    descricao: 'Avaliações e notas no texto',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var notas=(ctx.texto||'').match(/\b[0-5][.,]\d\s*(?:\/\s*5|estrelas?)/gi)||[];return{avaliacoes:notas};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
