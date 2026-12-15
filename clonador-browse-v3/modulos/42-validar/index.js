/* K-LONE módulo 42 — validar: Valida campos obrigatórios dos dados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['validar'] = {
    descricao: 'Valida campos obrigatórios dos dados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var d=ctx.dados||{};var faltando=['url','titulo'].filter(c=>!d[c]);return{valido:!faltando.length,faltando};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
