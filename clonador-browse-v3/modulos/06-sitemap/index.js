/* K-LONE módulo 06 — sitemap: Gera sitemap.xml dos links internos. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['sitemap'] = {
    descricao: 'Gera sitemap.xml dos links internos',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var urls=[...new Set((ctx.dados.linksInternos||[]).map(l=>l.url))];return{sitemap:'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>'};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
