/* K-LONE módulo 26 — enderecos: Endereços prováveis no texto. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['enderecos'] = {
    descricao: 'Endereços prováveis no texto',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var linhas=(ctx.texto||'').split('\n').filter(l=>/(rua|avenida|av\.|rodovia|cep\s*\d)/i.test(l));return{enderecos:linhas.slice(0,20)};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
