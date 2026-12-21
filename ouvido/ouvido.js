// ouvido.js — ouvido do K-LONE, um arquivo só.
//
// Descrição em texto normal do que é pra fazer: o K-LONE é os ouvidos do Corpo Universal. Ele ouve a voz do KORVIL em português, transcreve ao vivo o que foi falado, reconhece os nomes das IAs e dos setores (falados do jeito normal, sem falar a letra K) e entrega o entendimento para quem precisar: a K-ONVERSA fala, o Kor vê, o K-B.D faz a lógica, o Kai arquiteta e executa.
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
// K- K-LONE konector K-ONVERSA Kor K-B.D Kai K-
//
// RECONHECIMENTO DE VOZ POR NOME: ele só chama qualquer uma ou todas, e
// elas reconhecem automaticamente quando ele chama o nome delas. O nome
// falado não tem acento, não tem traço, não tem ponto, não tem nada: kai,
// kor, kbd, genesis, sok, alfa, klone, conversa, kod, armagedom, forja,
// omfome, editor, escrituario, estrutuario, apocalipse, omega, kl,
// kuantus, korvil, sistema k, tp, afortunado, alma. Em vez de falar
// S ponto O ponto K, ele fala SOK, assim, e eles reconhecem também,
// aparecem, conversam com ele, interagem e tudo mais. Ele pode chamar um,
// pode chamar dois ao mesmo tempo, pode falar para um, falar para outro,
// e assim vai: vários nomes na mesma fala são reconhecidos, quem apareceu
// é mostrado, cada chamado responde e interage, e a fala é direcionada
// para um ou outro conforme o nome citado no comando. O ouvido normaliza o
// que foi ouvido removendo acentos, traços, pontos e pontuação, reconhece
// também as formas escritas normalizadas (K-B.D, K-LONE, K-ONVERSA etc.),
// e "todas", "todos" ou "korvil" chama todas de uma vez. Escutando em
// stand-by com a página aberta e o microfone permitido, sem apertar botão
// depois de permitir uma vez: ao reconhecer, mostra quem foi chamado,
// acende e ativa pelo konector, responde chamando pelo nome e fica
// esperando o comando. Todos interligados, usando todas as coisas
// quando for preciso; quando ele pedir, já deixar tudo com os konectores
// e com os códigos KOD.
//
// Plugin do konector: https://korvil-app.github.io/kod/konector/plugin.js
// Como usar: colocar UMA linha em qualquer página dele:
// <script src="https://korvil-app.github.io/klone/ouvido/ouvido.js"></script>
// A tela aparece sozinha, com os botões de baixar o arquivo completo e
// copiar todo o código do arquivo completo sempre visíveis.

(function () {
  "use strict";
  var COMANDO_KOD = "K- K-LONE konector K-ONVERSA Kor K-B.D Kai K-";
  var PLUGIN_URL = "https://korvil-app.github.io/kod/konector/plugin.js";
  var IAS = ["Gênesis","S.O.K.","Estrutuário","ALFA","Kor","K-B.D","K-LONE","K-ONVERSA","KOD","Armagedom","Forja","K-OMFOME","Kai","K-EDITOR","Escrituário","Apocalipse","Ômega","K.L","K-UANTUS","KORVIL"];
  var SETORES = ["SISTEMA K","K-TP","K-AFORTUNADO","K-ALMA"];
  var FALADAS = {"genesis":"Gênesis","sok":"S.O.K.","s o k":"S.O.K.","estrutuario":"Estrutuário","alfa":"ALFA","kor":"Kor","core":"Kor","k b d":"K-B.D","kbd":"K-B.D","banco de dados":"K-B.D","klone":"K-LONE","k lone":"K-LONE","lone":"K-LONE","clone":"K-LONE","konversa":"K-ONVERSA","k onversa":"K-ONVERSA","conversa":"K-ONVERSA","kod":"KOD","armagedom":"Armagedom","forja":"Forja","komfome":"K-OMFOME","omfome":"K-OMFOME","k omfome":"K-OMFOME","com fome":"K-OMFOME","kai":"Kai","k editor":"K-EDITOR","editor":"K-EDITOR","escrituario":"Escrituário","apocalipse":"Apocalipse","omega":"Ômega","k l":"K.L","kl":"K.L","loja":"K.L","kuantus":"K-UANTUS","quantus":"K-UANTUS","korvil":"KORVIL","sistema k":"SISTEMA K","k tp":"K-TP","tp":"K-TP","kafortunado":"K-AFORTUNADO","k afortunado":"K-AFORTUNADO","afortunado":"K-AFORTUNADO","k alma":"K-ALMA","alma":"K-ALMA"};
  function semAcento(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
  function interpretar(texto){
    var alvo=" "+semAcento(texto)+" ", achados=[];
    var todas=/\b(todas|todos|korvil)\b/.test(alvo);
    if(todas) achados=IAS.concat(SETORES).slice();
    var posicoes={};
    Object.keys(FALADAS).sort(function(a,b){return b.length-a.length;}).forEach(function(fala){
      var i=alvo.indexOf(" "+fala+" ");
      if(i>=0 && achados.indexOf(FALADAS[fala])<0){ achados.push(FALADAS[fala]); posicoes[FALADAS[fala]]=i; }
    });
    if(!todas) achados.sort(function(a,b){return posicoes[a]-posicoes[b];});
    var t=semAcento(texto);
    var acao=/\b(abre|abrir|liga|ligar|ativa|ativar|comeca|inicia)\b/.test(t)?"ativar":/\b(parar|fecha|fechar|desliga|desligar)\b/.test(t)?"parar":/\b(fala|falar|diz|dizer)\b/.test(t)?"falar":/\b(ve|ver|olha|olhar|escaneia|escanear|fotografa|fotografar)\b/.test(t)?"ver":/\b(ouve|ouvir|escuta|escutar)\b/.test(t)?"ouvir":"entender";
    return {texto:String(texto||""),ias:achados,chamados:achados,direcionadoPara:achados.length?achados[0]:null,todas:todas,acao:acao,comandoKOD:achados.length?("K- "+achados[0]+" konector "+achados.slice(1).join(" ")+" K-").replace("  "," "):""};
  }
  if(typeof module!=="undefined" && module.exports){ module.exports={interpretar:interpretar,normalizar:semAcento,COMANDO_KOD:COMANDO_KOD}; return; }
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

  var rec = null, ouvindo = false, ouvintes = [];
  function avisar(tipo, dados){ ouvintes.forEach(function(f){ try{f(tipo,dados);}catch(e){} }); document.dispatchEvent(new CustomEvent("klone-ouvido",{detail:{tipo:tipo,dados:dados}})); }
  function suportado(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
  function ouvir(){
    if(!suportado()){ avisar("erro",{mensagem:"Reconhecimento de voz não suportado neste navegador."}); return false; }
    if(ouvindo) return true;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    rec = new SR(); rec.lang = "pt-BR"; rec.continuous = true; rec.interimResults = true;
    rec.onresult = function(ev){
      for(var i=ev.resultIndex;i<ev.results.length;i++){
        var texto = ev.results[i][0].transcript;
        if(ev.results[i].isFinal){ var ent=interpretar(texto); avisar("transcricao", ent); if(ent.chamados.length) avisar("chamado", ent); }
        else avisar("parcial", {texto:texto});
      }
    };
    rec.onerror = function(ev){ avisar("erro",{mensagem:ev.error}); };
    rec.onend = function(){ if(ouvindo){ try{rec.start();}catch(e){} } };
    rec.start(); ouvindo = true; avisar("ouvindo",{}); return true;
  }
  function parar(){ ouvindo=false; if(rec) try{rec.stop();}catch(e){} avisar("parou",{}); }
  window.KLONE_OUVIDO = { comandoKOD:COMANDO_KOD, plugin:PLUGIN_URL, ias:IAS, setores:SETORES, suportado:suportado, ouvir:ouvir, parar:parar, interpretar:interpretar, aoOuvir:function(f){ouvintes.push(f);} };
  if(typeof document!=="undefined" && document.body){
    carregarPlugin();
    var box = tela("K-LONE — Ouvido");
    var btn = document.createElement("button"); btn.textContent = "Ouvir";
    var saida = document.createElement("pre"); saida.style.whiteSpace="pre-wrap";
    saida.textContent = suportado() ? "Pronto. Toque em Ouvir e fale em português." : "Este navegador não tem reconhecimento de voz.";
    btn.onclick = function(){ if(ouvindo){ parar(); btn.textContent="Ouvir"; } else if(ouvir()) btn.textContent="Parar"; };
    // Stand-by: tenta escutar já ao abrir; se o navegador exigir toque/
    // permissão, basta tocar em Ouvir uma vez e depois não precisa botão.
    if(suportado() && ouvir()){ btn.textContent="Parar"; saida.textContent="Em stand-by, escutando… chame qualquer uma ou todas pelo nome."; }
    box.appendChild(btn); box.appendChild(saida); botoesArquivo(box,"ouvido.js");
    window.KLONE_OUVIDO.aoOuvir(function(tipo,d){
      if(tipo==="parcial") saida.textContent="Ouvindo: "+d.texto;
      if(tipo==="transcricao") saida.textContent="Falado: "+d.texto+"\nIAs: "+(d.ias.join(", ")||"nenhuma")+"\nAção: "+d.acao+(d.comandoKOD?"\n"+d.comandoKOD:"");
      if(tipo==="chamado"){
        box.style.boxShadow="0 0 22px #19b7ff";
        var quem=d.todas?"Todas":d.chamados.join(", ");
        saida.textContent="Apareceu: "+quem+" — ativado pelo konector. Fala direcionada para: "+(d.direcionadoPara||quem)+".\n"+d.comandoKOD+"\nEsperando o comando, chefe.";
        document.dispatchEvent(new CustomEvent("konector:chamado",{detail:d}));
        if("speechSynthesis" in window){ (d.todas?["Todas"]:d.chamados).forEach(function(nome,idx){ var f=new SpeechSynthesisUtterance(nome+" aqui, chefe."+(idx===0?" Pode falar.":"")); f.lang="pt-BR"; window.speechSynthesis.speak(f); }); }
        setTimeout(function(){ box.style.boxShadow=""; },4000);
      }
      if(tipo==="erro") saida.textContent="Erro: "+d.mensagem+" — toque em Ouvir uma vez para permitir o microfone.";
    });
  }
})();
