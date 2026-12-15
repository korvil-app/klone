/* K-LONE módulo 33 — agendar: Monta plano de agendamento de extração. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['agendar'] = {
    descricao: 'Monta plano de agendamento de extração',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{plano:{url:ctx.url||ctx.dados.url,intervaloHoras:ctx.intervaloHoras||24,proxima:new Date(Date.now()+(ctx.intervaloHoras||24)*3600e3).toISOString()}};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
