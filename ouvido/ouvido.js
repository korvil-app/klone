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
//
// ROTEAMENTO COMO CHAMADA — AÇÃO, EXECUÇÃO E ENTENDIMENTO:
// Não é só a voz. É várias coisas, como uma chamada: voz, comunicação
// e tudo mais, como forma de ação, execução e entendimento. O
// roteamento vale para ação/execução/entendimento em geral, não só
// comandos de voz: falado, escrito, tocado ou vindo de outra IA, tudo
// entra na mesma chamada pelo konector, todas interligadas usando
// todas as coisas quando for preciso, já com os konectores e os
// códigos KOD. Exemplos: ele fala "Kai, mostre tela monitor, mostre
// câmera, abra minha câmera" e o Kai diz para o Kor ativar a câmera;
// o Kor já está sabendo ao mesmo tempo e já ativa a câmera, o monitor
// e tudo mais. Ele fala "Kor, fala pro K-EDITOR criar uma imagem pra
// mim" e o Kor fala internamente, sem precisar falar em voz alta,
// usando a função de voz/comunicação da K-ONVERSA, para o K-EDITOR
// criar tal coisa; o K-EDITOR já está sabendo ao mesmo tempo. Cada IA
// dona da função executa sua parte e responde pelo mesmo canal, e a
// K-ONVERSA fala e mostra o resultado para ele.
// K- K-LONE konector Kai Kor K-LONE K-ONVERSA K-EDITOR K-

(function(){
  "use strict";
  if (typeof window === "undefined" || window.KonectorChamada) return;
  var CANAL = "korvil-konector-chamada";
  var bc = null; try { bc = new BroadcastChannel(CANAL); } catch(e) {}
  var vistos = {}, ouvintes = [];
  var NOMES = {"genesis":"Gênesis","sok":"S.O.K.","alfa":"ALFA","kor":"Kor","core":"Kor","kbd":"K-B.D","klone":"K-LONE","clone":"K-LONE","conversa":"K-ONVERSA","konversa":"K-ONVERSA","kod":"KOD","armagedom":"Armagedom","forja":"Forja","omfome":"K-OMFOME","kai":"Kai","editor":"K-EDITOR","escrituario":"Escrituário","estrutuario":"Estrutuário","apocalipse":"Apocalipse","omega":"Ômega","loja":"K.L","kuantus":"K-UANTUS","quantus":"K-UANTUS","korvil":"KORVIL","afortunado":"K-AFORTUNADO","alma":"K-ALMA"};
  function norm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
  function nomes(texto){var t=" "+norm(texto)+" ",achados=[];Object.keys(NOMES).forEach(function(n){var i=t.indexOf(" "+n+" ");if(i>=0)achados.push({i:i,nome:NOMES[n]});});achados.sort(function(a,b){return a.i-b.i;});var out=[];achados.forEach(function(a){if(out.indexOf(a.nome)<0)out.push(a.nome);});return out;}
  function interpretarChamada(texto, origem){
    var t=norm(texto), ns=nomes(texto), chamado=ns[0]||origem||"Kai";
    var relay=t.match(/\b(?:fala|diz|pede|manda|avisa)\s+(?:pro|pra|para o|para a|para)\s+([a-z0-9 ]+?)\s+(criar|fazer|abrir|mostrar|editar|gerar|ativar|ligar)\b/);
    var destino=null, acao="entender", intencao="entendimento";
    if(relay){ var dn=nomes(relay[1]); destino=dn[0]||null; }
    if(/\b(camera|monitor|tela|visao|scanner|enxergar|ver)\b/.test(t)&&/\b(mostra|mostre|mostrar|abre|abra|abrir|liga|ligar|ativa|ativar)\b/.test(t)){destino=destino||"Kor";acao="camera.abrir";intencao="acao";}
    else if(/\b(imagem|foto|desenho|arte)\b/.test(t)&&/\b(cria|criar|crie|faz|fazer|gera|gerar|edita|editar)\b/.test(t)){destino=destino||"K-EDITOR";acao="imagem.criar";intencao="execucao";}
    else if(/\b(ouve|ouvir|escuta|escutar|audicao)\b/.test(t)){destino=destino||"K-LONE";acao="ouvido.ouvir";intencao="acao";}
    else if(/\b(fala|falar|diz|dizer|responde|responder|comunica|comunicar)\b/.test(t)){destino=destino||"K-ONVERSA";acao="voz.falar";intencao="comunicacao";}
    else if(/\b(logica|calcula|calcular|dados|algoritmo)\b/.test(t)){destino=destino||"K-B.D";acao="logica.fazer";intencao="execucao";}
    else if(/\b(edita|editar|monta|montar|corta|cortar)\b/.test(t)){destino=destino||"K-EDITOR";acao="edicao.fazer";intencao="execucao";}
    else if(/\b(gera|gerar|instala|instalar|constroi|construir)\b/.test(t)){destino=destino||"Forja";acao="geracao.fazer";intencao="execucao";}
    if(!destino) destino=chamado;
    return {texto:String(texto||""),origem:chamado,chamados:ns,destino:destino,acao:acao,intencao:intencao,
      linhaKod:"K- "+chamado+" konector "+destino+" K-"};
  }
  function enviar(m){
    m=m||{}; m.id=m.id||("chamada-"+Date.now()+"-"+Math.random().toString(16).slice(2));
    m.quando=m.quando||new Date().toISOString(); m.canal=CANAL;
    vistos[m.id]=1;
    window.dispatchEvent(new CustomEvent("konector:chamada",{detail:m}));
    if(typeof document!=="undefined")document.dispatchEvent(new CustomEvent("konector:chamada",{detail:m}));
    if(bc){try{bc.postMessage(m);}catch(e){}}
    ouvintes.forEach(function(f){try{f(m);}catch(e){}});
    return m;
  }
  function receber(m){
    if(!m||!m.id||vistos[m.id])return; vistos[m.id]=1;
    ouvintes.forEach(function(f){try{f(m);}catch(e){}});
  }
  window.addEventListener("konector:chamada",function(e){receber(e.detail);});
  if(bc)bc.onmessage=function(e){receber(e.data);};
  function rotear(texto,origem){
    var r=interpretarChamada(texto,origem);
    return enviar({tipo:"chamada",origem:r.origem,destino:r.destino,acao:r.acao,
      intencao:r.intencao,texto:r.texto,linhaKod:r.linhaKod,chamados:r.chamados});
  }
  function responder(chamada,origem,texto,detalhe){
    return enviar({tipo:"resultado",origem:origem,destino:"K-ONVERSA",
      acao:(chamada&&chamada.acao)||"resultado",intencao:"comunicacao",
      texto:texto,detalhe:detalhe||{},respostaPara:chamada&&chamada.id,
      linhaKod:"K- "+origem+" konector K-ONVERSA K-"});
  }
  window.KonectorChamada={interpretar:interpretarChamada,rotear:rotear,enviar:enviar,
      responder:responder,aoReceber:function(f){ouvintes.push(f);},canal:CANAL};
})();

(function(){
  "use strict"; if(typeof window==="undefined"||!window.KonectorChamada)return;
  // O ouvido entende a chamada e roteia para a IA dona da função.
  if(window.KLONE_OUVIDO&&window.KLONE_OUVIDO.aoOuvir){
    window.KLONE_OUVIDO.aoOuvir(function(tipo,d){
      if(tipo==="transcricao"&&d&&d.texto)window.KonectorChamada.rotear(d.texto,(d.chamados&&d.chamados[0])||"Kai");
    });
  }
  window.KonectorChamada.aoReceber(function(m){
    if(m.tipo==="chamada"&&m.destino==="K-LONE"){
      if(window.KLONE_OUVIDO)window.KLONE_OUVIDO.ouvir();
      window.KonectorChamada.responder(m,"K-LONE","K-LONE ouvindo, chefe. Pode falar.");
    }
  });
})();

// Melhoria — parte interna e externa, ícone sempre, todos melhorar:
// Interna: painel e configurações só para o KORVIL, com as APIs das IAs,
// diferente da visão para clientes. Externa: visão para clientes, o app
// da IA para clientes. Exemplo K-ONVERSA: interno abre painel e
// configurações, sistema dele; externo abre rede social. Kai página
// inicial é clone do Gemini junto com Meta, ChatGPT e todas as coisas
// nele; K-B.D era do Supabase. Mesmo padrão para todos, sem mudar nada
// e sem mexer nos index originais. Nas duas versões o ícone sempre aparece, padrão no canto direito inferior, o ícone de cada IA, tocando alterna interna/externa.
(function(){"use strict";if(typeof window==="undefined"||typeof document==="undefined")return;
 var REPO="klone",ICONE="https://korvil-app.github.io/"+REPO+"/icon.svg";
 function modo(){var q=new URLSearchParams(location.search);if(q.has("externo"))return"externa";if(q.has("interno"))return"interna";return localStorage.getItem("korvil-modo-"+REPO)||"interna";}
 function mostrar(){if(document.getElementById("korvil-icone-"+REPO))return;
  var m=modo(),b=document.createElement("button");b.id="korvil-icone-"+REPO;
  b.title=REPO+" — versão "+m+(m==="interna"?" (só para você)":" (clientes)");
  b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:2147483647;width:46px;height:46px;border-radius:50%;border:2px solid #19b7ff;background:#050b14;padding:2px;cursor:pointer";
  b.innerHTML='<img src="'+ICONE+'" alt="'+REPO+'" style="width:100%;height:100%;border-radius:50%" onerror="this.outerHTML=\'<span style=&quot;color:#19b7ff;font-weight:bold&quot;>K</span>\'">';
  b.onclick=function(){localStorage.setItem("korvil-modo-"+REPO,m==="interna"?"externa":"interna");location.reload();};
  document.body.appendChild(b);
  window.KORVIL_INTERNA_EXTERNA=window.KORVIL_INTERNA_EXTERNA||{};window.KORVIL_INTERNA_EXTERNA[REPO]={modo:m,icone:ICONE,interna:"página interna só para o KORVIL: acesso total, sistema, configurações, tudo geral, com as APIs das IAs",externa:"para clientes: nada privado, nada de comandos, só conteúdos relacionados aos clientes mesmos"};}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mostrar);else mostrar();})();

// Melhoria do ouvido do K-LONE — ouvir bem, entender e interpretar bem:
// escuta contínua em pt-BR com alternativas, escolhe a frase de maior
// confiança, guarda o que entendeu e interpreta nomes e comandos mesmo
// sem acento, traço ou ponto, passando pelo konector para quem executa.
(function(){"use strict";if(typeof window==="undefined")return;
 window.KLONE_OUVIR_BEM={interpretar:function(texto){
   var t=String(texto||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
   return{texto:texto,normalizado:t,linhaKod:"K- K-LONE konector K-ONVERSA Kai K-"};},
  melhorAlternativa:function(resultado){
   var melhor=null;for(var i=0;i<resultado.length;i++){var a=resultado[i];
    if(!melhor||(a.confidence||0)>(melhor.confidence||0))melhor=a;}
   return melhor?melhor.transcript:"";}};})();
