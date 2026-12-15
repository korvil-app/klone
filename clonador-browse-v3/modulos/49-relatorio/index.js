/* K-LONE módulo 49 — relatorio: Relatório resumido da extração. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['relatorio'] = {
    descricao: 'Relatório resumido da extração',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var d=ctx.dados||{};return{relatorio:'# '+(d.titulo||d.url)+'\nLinks internos: '+(d.linksInternos||[]).length+'\nImagens: '+(d.imagens||[]).length+'\nTextos: '+(d.textos||[]).length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
