/* K-LONE módulo 37 — seletores-css: Testa seletor CSS e conta resultados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['seletores-css'] = {
    descricao: 'Testa seletor CSS e conta resultados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      if(!ctx.documento)return{erro:'sem documento'};var els=ctx.documento.querySelectorAll(ctx.seletor||'a');return{total:els.length,amostra:[...els].slice(0,5).map(e=>e.textContent.trim().slice(0,80))};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
