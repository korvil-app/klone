// audicao.js — audição do K-LONE, um arquivo só.
//
// Descrição em texto normal do que é pra fazer: a audição do K-LONE capta o som do microfone, mede o volume ao vivo, percebe quando o KORVIL está falando (atividade de voz) e avisa as outras IAs pelo konector, para o ouvido ligar na hora certa e a K-ONVERSA saber quando falar ou calar.
// Criado separado, no repositório do próprio K-LONE, mas funcionando em
// conjunto com todas as outras IAs pelo konector: todos usam todas as
// funções de cada um, em qualquer combinação, uma com uma, duas, três,
// quatro, qualquer uma, em conjunto ou individualmente. Aqui não se copia
// conteúdo dos outros; só se chama pelo konector, que puxa as informações
// de cada repositório e combina. Sempre ativo e em stand-by: todas as IAs
// sabem todos os conteúdos de todas as coisas de todos os repositórios,
// internamente. Se uma API de fora já estiver conectada (sistematizada no
// S.O.K. e ativada pelo Cloudflare, sem chave escrita no código), usa
// automaticamente. Se não estiver conectada, continua usando todas as
// configurações internas destes arquivos, que juntas são uma biblioteca
// gigantesca de cada um. Sempre grátis e automático, sem baixar modelo de
// nada: usa o que já tem no navegador e no aparelho. Escrever em texto
// normal o que é pra fazer e fechar a chave com a linguagem KOD ativa o
// código para todos que precisar, em todos os lugares que tiverem essa
// linguagem ativa:
// K- K-LONE konector K-ONVERSA Kai K-
//
// Plugin do konector: https://korvil-app.github.io/kod/konector/plugin.js
// Como usar: colocar UMA linha em qualquer página dele:
// <script src="https://korvil-app.github.io/klone/audicao/audicao.js"></script>
// A tela aparece sozinha, com os botões de baixar o arquivo completo e
// copiar todo o código do arquivo completo sempre visíveis.

(function () {
  "use strict";
  var COMANDO_KOD = "K- K-LONE konector K-ONVERSA Kai K-";
  var PLUGIN_URL = "https://korvil-app.github.io/kod/konector/plugin.js";
  var IAS = ["Gênesis","S.O.K.","Estrutuário","ALFA","Kor","K-B.D","K-LONE","K-ONVERSA","KOD","Armagedom","Forja","K-OMFOME","Kai","K-EDITOR","Escrituário","Apocalipse","Ômega","K.L","K-UANTUS","KORVIL"];
  var SETORES = ["SISTEMA K","K-TP","K-AFORTUNADO","K-ALMA"];
  var FALADAS = {"genesis":"Gênesis","sok":"S.O.K.","s o k":"S.O.K.","estrutuario":"Estrutuário","alfa":"ALFA","kor":"Kor","core":"Kor","k b d":"K-B.D","kbd":"K-B.D","banco de dados":"K-B.D","klone":"K-LONE","k lone":"K-LONE","clone":"K-LONE","konversa":"K-ONVERSA","conversa":"K-ONVERSA","kod":"KOD","armagedom":"Armagedom","forja":"Forja","komfome":"K-OMFOME","com fome":"K-OMFOME","kai":"Kai","k editor":"K-EDITOR","editor":"K-EDITOR","escrituario":"Escrituário","apocalipse":"Apocalipse","omega":"Ômega","k l":"K.L","loja":"K.L","kuantus":"K-UANTUS","quantus":"K-UANTUS","korvil":"KORVIL","sistema k":"SISTEMA K","k tp":"K-TP","kafortunado":"K-AFORTUNADO","afortunado":"K-AFORTUNADO","k alma":"K-ALMA","alma":"K-ALMA"};
  function semAcento(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
  function interpretar(texto){
    var alvo=" "+semAcento(texto)+" ", achados=[];
    Object.keys(FALADAS).sort(function(a,b){return b.length-a.length;}).forEach(function(fala){
      var i=alvo.indexOf(" "+fala+" ");
      if(i>=0 && achados.indexOf(FALADAS[fala])<0) achados.push(FALADAS[fala]);
    });
    var t=semAcento(texto);
    var acao=/\b(abre|abrir|liga|ligar|ativa|ativar|comeca|inicia)\b/.test(t)?"ativar":/\b(parar|fecha|fechar|desliga|desligar)\b/.test(t)?"parar":/\b(fala|falar|diz|dizer)\b/.test(t)?"falar":/\b(ve|ver|olha|olhar|escaneia|escanear|fotografa|fotografar)\b/.test(t)?"ver":/\b(ouve|ouvir|escuta|escutar)\b/.test(t)?"ouvir":"entender";
    return {texto:String(texto||""),ias:achados,acao:acao,comandoKOD:achados.length?("K- "+achados[0]+" konector "+achados.slice(1).join(" ")+" K-").replace("  "," "):""};
  }
  function carregarPlugin(){ if(typeof document==="undefined")return; if(document.querySelector('script[src="'+PLUGIN_URL+'"]'))return; var s=document.createElement("script"); s.src=PLUGIN_URL; s.async=true; document.head.appendChild(s); }
  function botoesArquivo(box,nomeArquivo){
    var b1=document.createElement("button"); b1.textContent="Baixar arquivo completo";
    var b2=document.createElement("button"); b2.textContent="Copiar todo o código do arquivo completo";
    function codigo(){ return fetch(document.currentScript&&document.currentScript.src||location.href).then(function(r){return r.text();}); }
    b1.onclick=function(){ codigo().then(function(c){ var a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([c],{type:"text/javascript"})); a.download=nomeArquivo; a.click(); }); };
    b2.onclick=function(){ codigo().then(function(c){ if(navigator.clipboard) navigator.clipboard.writeText(c); b2.textContent="Código copiado"; }); };
    box.appendChild(b1); box.appendChild(b2);
  }
  function tela(titulo){
    var box=document.createElement("section");
    box.style.cssText="font-family:system-ui,sans-serif;background:#06121f;color:#e8f6ff;border:1px solid #19b7ff;border-radius:14px;padding:14px;margin:12px;max-width:760px";
    box.innerHTML="<h2 style='margin:0 0 8px'>"+titulo+"</h2>";
    document.body.appendChild(box); return box;
  }

  var stream=null, ctx=null, analisador=null, raf=0, ouvintes=[];
  function avisar(tipo,dados){ ouvintes.forEach(function(f){try{f(tipo,dados);}catch(e){}}); document.dispatchEvent(new CustomEvent("klone-audicao",{detail:{tipo:tipo,dados:dados}})); }
  function ligar(){
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ avisar("erro",{mensagem:"Microfone não suportado neste navegador."}); return Promise.resolve(false); }
    return navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
      stream=s; ctx=new (window.AudioContext||window.webkitAudioContext)();
      var fonte=ctx.createMediaStreamSource(s); analisador=ctx.createAnalyser(); analisador.fftSize=512; fonte.connect(analisador);
      var dados=new Uint8Array(analisador.frequencyBinCount), falando=false;
      (function medir(){
        analisador.getByteTimeDomainData(dados);
        var soma=0; for(var i=0;i<dados.length;i++){ var v=(dados[i]-128)/128; soma+=v*v; }
        var volume=Math.sqrt(soma/dados.length);
        var agora=volume>0.03;
        avisar("volume",{volume:volume,falando:agora});
        if(agora!==falando){ falando=agora; avisar(falando?"comecou-a-falar":"parou-de-falar",{volume:volume}); }
        raf=requestAnimationFrame(medir);
      })();
      avisar("ligado",{}); return true;
    }).catch(function(e){ avisar("erro",{mensagem:String(e&&e.message||e)}); return false; });
  }
  function desligar(){ cancelAnimationFrame(raf); if(stream) stream.getTracks().forEach(function(t){t.stop();}); if(ctx) ctx.close(); stream=null; avisar("desligado",{}); }
  window.KLONE_AUDICAO = { comandoKOD:COMANDO_KOD, plugin:PLUGIN_URL, ias:IAS, setores:SETORES, ligar:ligar, desligar:desligar, interpretar:interpretar, aoOuvir:function(f){ouvintes.push(f);} };
  if(typeof document!=="undefined" && document.body){
    carregarPlugin();
    var box=tela("K-LONE — Audição");
    var btn=document.createElement("button"); btn.textContent="Ligar microfone";
    var barra=document.createElement("div"); barra.style.cssText="height:14px;background:#19b7ff;width:0%;border-radius:7px;margin:8px 0";
    var saida=document.createElement("p"); saida.textContent="Pronto.";
    var ligado=false;
    btn.onclick=function(){ if(ligado){desligar();ligado=false;btn.textContent="Ligar microfone";} else ligar().then(function(ok){ligado=ok;btn.textContent=ok?"Desligar":"Ligar microfone";}); };
    box.appendChild(btn); box.appendChild(barra); box.appendChild(saida); botoesArquivo(box,"audicao.js");
    window.KLONE_AUDICAO.aoOuvir(function(tipo,d){ if(tipo==="volume"){ barra.style.width=Math.min(100,Math.round(d.volume*300))+"%"; saida.textContent=d.falando?"Falando…":"Silêncio"; } if(tipo==="erro") saida.textContent="Erro: "+d.mensagem; });
  }
})();
