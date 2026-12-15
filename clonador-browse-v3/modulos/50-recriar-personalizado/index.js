/* K-LONE módulo 50 — recriar-personalizado: Recria página personalizada a partir dos dados. Só clonagem, no repo klone. */
(function (global) {
  'use strict';
  global.KLONE_MODULOS = global.KLONE_MODULOS || {};
  global.KLONE_MODULOS['recriar-personalizado'] = {
    descricao: 'Recria página personalizada a partir dos dados',
    executar: function (ctx) {
      ctx = ctx || {}; ctx.dados = ctx.dados || {}; ctx.texto = ctx.texto || '';
      var d=ctx.dados||{};
      var html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body style="background:#05010d;color:#eef;font-family:Arial"><h1>'+(d.titulo||'Recriado')+'</h1>'+(d.textos||[]).map(t=>'<p>'+t+'</p>').join('')+'</body></html>';
      /* Adaptador GitHub: se o core estiver carregado, já entrega ajustado para Pages. */
      if (global.KLONE_CORE && global.KLONE_CORE.adaptarParaGithub) {
        var adaptado=global.KLONE_CORE.adaptarParaGithub(ctx.arquivos&&ctx.arquivos.length?ctx.arquivos:[{nome:'index.html',conteudo:html}]);
        return{html:html,arquivosAdaptados:adaptado.arquivos,ajustes:adaptado.ajustes,naoRoda:adaptado.naoRoda,relatorioAjustes:adaptado.relatorio};
      }
      return{html:html,observacao:'Carregue o core.js para o ajuste automático para GitHub Pages.'};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
