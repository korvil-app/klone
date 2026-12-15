/* K-LONE módulo 09 — titulos: Hierarquia de títulos da página. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['titulos'] = {
    descricao: 'Hierarquia de títulos da página',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{hierarquia:(ctx.dados.titulos||[]).map(t=>'  '.repeat(Math.max(0,Number(t.nivel[1])-1))+t.nivel+' '+t.texto).join('\n')};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
