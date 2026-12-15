/* K-LONE módulo 13 — imagens: Imagens com alt e origem. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['imagens'] = {
    descricao: 'Imagens com alt e origem',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{imagens:ctx.dados.imagens||[],semAlt:(ctx.dados.imagens||[]).filter(i=>!i.alt).length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
