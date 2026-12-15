/* K-LONE módulo 47 — api-webhook: Monta carga para API/webhook do dono. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['api-webhook'] = {
    descricao: 'Monta carga para API/webhook do dono',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      return{carga:{origem:(ctx.dados||{}).url,titulo:(ctx.dados||{}).titulo,quando:new Date().toISOString()},destino:ctx.webhook||null,observacao:'Só envia com destino autorizado pelo dono.'};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
