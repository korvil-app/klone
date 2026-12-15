/* K-LONE módulo 40 — limpar-dados: Limpa espaços e vazios dos textos. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['limpar-dados'] = {
    descricao: 'Limpa espaços e vazios dos textos',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{textos:(ctx.dados.textos||[]).map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean)};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
