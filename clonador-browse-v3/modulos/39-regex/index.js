/* K-LONE módulo 39 — regex: Extrai por expressão regular. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['regex'] = {
    descricao: 'Extrai por expressão regular',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var re=new RegExp(ctx.padrao||'\\d+','g');return{encontrados:(ctx.texto||'').match(re)||[]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
