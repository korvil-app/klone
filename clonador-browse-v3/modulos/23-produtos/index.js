/* K-LONE módulo 23 — produtos: Candidatos a produto: título + preço próximo. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['produtos'] = {
    descricao: 'Candidatos a produto: título + preço próximo',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var precos=ctx.dados.precos||[];return{produtos:(ctx.dados.titulos||[]).map((t,i)=>({nome:t.texto,preco:precos[i]||null}))};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
