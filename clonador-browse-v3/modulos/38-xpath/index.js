/* K-LONE módulo 38 — xpath: Avalia XPath no documento. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['xpath'] = {
    descricao: 'Avalia XPath no documento',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      if(!ctx.documento||!ctx.documento.evaluate)return{erro:'XPath indisponível'};var r=ctx.documento.evaluate(ctx.xpath||'//h1',ctx.documento,null,7,null);var out=[];for(var i=0;i<r.snapshotLength;i++)out.push(r.snapshotItem(i).textContent.trim());return{resultados:out};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
