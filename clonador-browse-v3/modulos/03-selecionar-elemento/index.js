/* K-LONE módulo 03 — selecionar-elemento: Seleciona elementos por seletor CSS no documento. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['selecionar-elemento'] = {
    descricao: 'Seleciona elementos por seletor CSS no documento',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      if(!ctx.documento)return{erro:'sem documento'};return{elementos:[...ctx.documento.querySelectorAll(ctx.seletor||'h1,h2')].map(e=>e.textContent.trim())};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
