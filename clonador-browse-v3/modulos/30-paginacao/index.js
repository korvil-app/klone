/* K-LONE módulo 30 — paginacao: Detecta links de próxima página. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['paginacao'] = {
    descricao: 'Detecta links de próxima página',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var prox=(ctx.dados.linksInternos||[]).filter(l=>/(pr[oó]xima|next|page=\d+|pagina=\d+)/i.test(l.texto+' '+l.url));return{proximas:prox};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
