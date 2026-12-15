/* K-LONE módulo 44 — exportar-json: Exporta os dados em JSON. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['exportar-json'] = {
    descricao: 'Exporta os dados em JSON',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{json:JSON.stringify(ctx.dados||{},null,2)};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
