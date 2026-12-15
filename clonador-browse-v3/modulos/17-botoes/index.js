/* K-LONE módulo 17 — botoes: Botões e chamadas de ação. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['botoes'] = {
    descricao: 'Botões e chamadas de ação',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{botoes:[...new Set(ctx.dados.botoes||[])]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
