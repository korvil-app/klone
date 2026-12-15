/* K-LONE módulo 21 — dados-estruturados: Dados estruturados JSON-LD. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['dados-estruturados'] = {
    descricao: 'Dados estruturados JSON-LD',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{estruturados:ctx.dados.estruturados||[]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
