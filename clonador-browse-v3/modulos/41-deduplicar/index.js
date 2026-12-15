/* K-LONE módulo 41 — deduplicar: Remove duplicados de qualquer lista. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['deduplicar'] = {
    descricao: 'Remove duplicados de qualquer lista',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var lista=ctx.lista||ctx.dados.textos||[];return{unicos:[...new Set(lista)],removidos:lista.length-[...new Set(lista)].length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
