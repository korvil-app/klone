/* K-LONE módulo 27 — datas: Datas encontradas no texto. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['datas'] = {
    descricao: 'Datas encontradas no texto',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{datas:(ctx.texto||'').match(/\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/g)||[]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
