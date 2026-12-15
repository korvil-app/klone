/* K-LONE módulo 46 — baixar-separado: Regra: até 5 arquivos e 10 MB baixa separado. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['baixar-separado'] = {
    descricao: 'Regra: até 5 arquivos e 10 MB baixa separado',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var arqs=ctx.arquivos||[];var total=arqs.reduce((a,f)=>a+(typeof f.conteudo==='string'?new Blob([f.conteudo]).size:(f.conteudo.byteLength||0)),0);return{modo:(arqs.length<=5&&total<=10*1024*1024)?'separado':'zip',totalBytes:total};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
