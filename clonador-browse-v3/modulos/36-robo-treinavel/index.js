/* K-LONE módulo 36 — robo-treinavel: Treina robô por seletores nomeados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['robo-treinavel'] = {
    descricao: 'Treina robô por seletores nomeados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var campos=ctx.campos||{};var saida={};if(ctx.documento)Object.entries(campos).forEach(([nome,sel])=>{var el=ctx.documento.querySelector(sel);saida[nome]=el?el.textContent.trim():null;});return{extraido:saida};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
