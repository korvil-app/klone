/* K-LONE módulo 34 — historico: Registra execução no histórico local. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['historico'] = {
    descricao: 'Registra execução no histórico local',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var h=ctx.historico||[];h.push({quando:new Date().toISOString(),url:ctx.url||(ctx.dados||{}).url});return{historico:h};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
