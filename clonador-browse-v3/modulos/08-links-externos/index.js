/* K-LONE módulo 08 — links-externos: Lista links externos por domínio. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['links-externos'] = {
    descricao: 'Lista links externos por domínio',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var por={};(ctx.dados.linksExternos||[]).forEach(l=>{try{var h=new URL(l.url).hostname;(por[h]=por[h]||[]).push(l.url);}catch(e){}});return{porDominio:por};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
