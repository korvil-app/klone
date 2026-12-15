/* K-LONE módulo 16 — formularios: Formulários e campos. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['formularios'] = {
    descricao: 'Formulários e campos',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{formularios:ctx.dados.formularios||[]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
