/* K-LONE módulo 45 — exportar-zip: Decide e prepara ZIP com os arquivos. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['exportar-zip'] = {
    descricao: 'Decide e prepara ZIP com os arquivos',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var arqs=ctx.arquivos||[];var total=arqs.reduce((a,f)=>a+(typeof f.conteudo==='string'?f.conteudo.length:0),0);return{modo:'zip',arquivos:arqs.length,bytesAprox:total};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
