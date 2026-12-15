/* K-LONE módulo 22 — precos: Preços encontrados no texto. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['precos'] = {
    descricao: 'Preços encontrados no texto',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{precos:[...new Set(ctx.dados.precos||[])]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
