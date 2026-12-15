/* K-LONE módulo 32 — monitorar-mudanca: Compara dois conjuntos e aponta mudanças. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['monitorar-mudanca'] = {
    descricao: 'Compara dois conjuntos e aponta mudanças',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var a=JSON.stringify(ctx.antes||{}),b=JSON.stringify(ctx.dados||{});return{mudou:a!==b,tamanhoAntes:a.length,tamanhoDepois:b.length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
