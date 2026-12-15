/* K-LONE módulo 48 — planilha: Converte tabelas para linhas de planilha. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['planilha'] = {
    descricao: 'Converte tabelas para linhas de planilha',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var t=(ctx.dados.tabelas||[])[0]||[];return{linhas:t,csv:t.map(l=>l.join(';')).join('\n')};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
