/* K-LONE módulo 04 — selecionar-texto: Extrai textos acima de um tamanho mínimo. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['selecionar-texto'] = {
    descricao: 'Extrai textos acima de um tamanho mínimo',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{textos:(ctx.dados.textos||[]).filter(t=>t.length>=(ctx.minimo||40))};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
