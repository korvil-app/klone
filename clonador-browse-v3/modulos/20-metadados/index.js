/* K-LONE módulo 20 — metadados: Metadados e Open Graph. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['metadados'] = {
    descricao: 'Metadados e Open Graph',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{metadados:ctx.dados.metadados||{}};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
