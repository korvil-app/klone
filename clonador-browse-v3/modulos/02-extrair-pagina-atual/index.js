/* K-LONE módulo 02 — extrair-pagina-atual: Resume a página atual extraída. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['extrair-pagina-atual'] = {
    descricao: 'Resume a página atual extraída',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var d=ctx.dados||{};return{titulo:d.titulo,url:d.url,titulos:(d.titulos||[]).length,links:(d.linksInternos||[]).length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
