/* K-LONE módulo 31 — rolagem-infinita: Detecta sinais de rolagem infinita. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['rolagem-infinita'] = {
    descricao: 'Detecta sinais de rolagem infinita',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var sinais=(ctx.texto||'').match(/carregar mais|load more|rolar para/i);return{provavel:!!sinais,sinal:sinais?sinais[0]:null};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
