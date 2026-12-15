/* K-LONE módulo 43 — exportar-csv: Exporta títulos e links em CSV. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['exportar-csv'] = {
    descricao: 'Exporta títulos e links em CSV',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var linhas=[['tipo','texto','url']];(ctx.dados.titulos||[]).forEach(t=>linhas.push(['titulo',t.texto,ctx.dados.url]));(ctx.dados.linksInternos||[]).forEach(l=>linhas.push(['link',l.texto,l.url]));return{csv:linhas.map(l=>l.map(v=>'"'+String(v||'').replace(/"/g,'""')+'"').join(',')).join('\n')};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
