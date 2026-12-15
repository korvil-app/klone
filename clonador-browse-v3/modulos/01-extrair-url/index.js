/* K-LONE módulo 01 — extrair-url: Extrai e normaliza URLs do texto/dados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['extrair-url'] = {
    descricao: 'Extrai e normaliza URLs do texto/dados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var urls=(ctx.texto||'').match(/https?:\/\/[^\s)]+/g)||[];return{urls:[...new Set(urls)]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
