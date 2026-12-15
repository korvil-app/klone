/* K-LONE módulo 25 — contatos: E-mails e telefones encontrados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['contatos'] = {
    descricao: 'E-mails e telefones encontrados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{emails:[...new Set(ctx.dados.emails||[])],telefones:[...new Set(ctx.dados.telefones||[])]};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
