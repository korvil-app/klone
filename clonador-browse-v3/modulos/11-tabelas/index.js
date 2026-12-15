/* K-LONE módulo 11 — tabelas: Tabelas extraídas em linhas e colunas. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['tabelas'] = {
    descricao: 'Tabelas extraídas em linhas e colunas',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{tabelas:ctx.dados.tabelas||[],total:(ctx.dados.tabelas||[]).length};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
