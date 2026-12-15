// KLONE - so clonagem e mapa funcao -> IA dona. Sem voz, sem camera.
(function(root){
"use strict";
var REGRAS=[
 ["konversa",/voz|audio falado|fala|transcri|ditado|voice|speech/i],
 ["kor",/camera|video|imagem|foto|visao|webcam|tela ao vivo/i],
 ["keditor",/editar video|edicao final|montagem|legenda final|render/i],
 ["kai",/prompt|texto|escrita|resumo de texto|chat de texto|redacao/i],
 ["kbd",/banco de dados|dados|planilha|tabela|sql|dataset/i],
 ["alfa",/memoria|lembrar|historico pessoal|perfil do dono/i],
 ["sok",/automacao|agendar|rotina|dispositivo|controle universal/i],
 ["forja",/construir app|codigo|programar|deploy|compilar/i],
 ["omega",/assistente pessoal|entrega|aprovacao|resumo do dia|artefato/i],
 ["klone",/clonar|clonagem|extrair site|scrap|importar fonte|mapa de funcoes/i],
 ["sistemak",/documento|contrato|recibo|proposta|curriculo|servico/i],
 ["ktp",/treino|exercicio|academia|plano de treino|progresso fisico/i],
 ["kafortunado",/financ|dinheiro|investimento|sorte|orcamento/i],
 ["kalma",/alma|bem estar|meditacao|espiritual/i],
 ["kloja",/loja|produto|venda|estoque|preco/i],
 ["komfome",/comida|delivery|restaurante|cardapio|fome/i]];
function mapearFuncoes(lista){
  return (lista||[]).map(function(nome){
    var texto=String(nome).trim();
    for(var i=0;i<REGRAS.length;i++){if(REGRAS[i][1].test(texto))return{funcao:texto,iaDona:REGRAS[i][0],motivo:"regra de nicho"};}
    return{funcao:texto,iaDona:"klone",motivo:"sem nicho claro: fica no klone para triagem do dono"};
  }).filter(function(x){return x.funcao;});
}
function extrairFuncoes(conteudo,tipo){
  var texto=String(conteudo||""),nomes=[];
  if(tipo==="json"||/^\s*[\[{]/.test(texto)){
    try{var obj=JSON.parse(texto);(function anda(o){
      if(Array.isArray(o))o.forEach(anda);
      else if(o&&typeof o==="object")Object.keys(o).forEach(function(k){
        if(/^(nome|name|titulo|title|funcao|feature|secao|section)$/i.test(k)&&typeof o[k]==="string")nomes.push(o[k]);
        anda(o[k]);});
    })(obj);}catch(e){}
  }
  if(!nomes.length){
    var re=/<h[1-3][^>]*>([^<]+)<\/h[1-3]>|<title[^>]*>([^<]+)<\/title>/gi,m;
    while((m=re.exec(texto)))nomes.push((m[1]||m[2]).trim());
  }
  if(!nomes.length)nomes=texto.split(/\r?\n|;/).map(function(l){return l.split(",")[0].replace(/^#+\s*/,"").trim();})
    .filter(function(l){return l.length>2&&l.length<90;});
  var vistos={},saida=[];
  nomes.forEach(function(n){var k=n.toLowerCase();if(!vistos[k]){vistos[k]=1;saida.push(n);}});
  return saida.slice(0,300);
}
function gerarMapaMd(mapa,origem){
  var linhas=["# Mapa funcao -> IA dona","Origem: "+(origem||"fonte importada"),""];
  mapa.forEach(function(x){linhas.push("- "+x.funcao+" -> **"+x.iaDona+"** ("+x.motivo+")");});
  linhas.push("","Regra: cada coisa so no repo da IA dona; combinado por eventos korvil:*.");
  return linhas.join("\n");
}
function gerarArquivosMapa(mapa,origem){
  return[{nome:"mapa-funcoes.md",conteudo:gerarMapaMd(mapa,origem)},
          {nome:"mapa-funcoes.json",conteudo:JSON.stringify({origem:origem||null,mapa:mapa},null,2)}];
}
function decidirDownload(qtd){return qtd>5?"zip":"separados";}
var TABELA_CRC=null;
function crc32(bytes){
  if(!TABELA_CRC){TABELA_CRC=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;TABELA_CRC[n]=c>>>0;}}
  var crc=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)crc=TABELA_CRC[(crc^bytes[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function criarZipStore(arquivos){
  var enc=new TextEncoder(),partes=[],central=[],desloc=0;
  function u16(v){return new Uint8Array([v&255,(v>>8)&255]);}
  function u32(v){return new Uint8Array([v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255]);}
  function junta(lista){var t=0;lista.forEach(function(p){t+=p.length;});var s=new Uint8Array(t),o=0;
    lista.forEach(function(p){s.set(p,o);o+=p.length;});return s;}
  arquivos.forEach(function(a){
    var nome=enc.encode(a.nome),dados=typeof a.conteudo==="string"?enc.encode(a.conteudo):a.conteudo,crc=crc32(dados);
    var local=junta([u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(dados.length),u32(dados.length),u16(nome.length),u16(0),nome,dados]);
    partes.push(local);
    central.push(junta([u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(dados.length),u32(dados.length),u16(nome.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(desloc),nome]));
    desloc+=local.length;
  });
  var dir=junta(central);
  var fim=junta([u32(0x06054b50),u16(0),u16(0),u16(arquivos.length),u16(arquivos.length),u32(dir.length),u32(desloc),u16(0)]);
  return junta(partes.concat([dir,fim]));
}
var api={mapearFuncoes:mapearFuncoes,extrairFuncoes:extrairFuncoes,gerarMapaMd:gerarMapaMd,
  gerarArquivosMapa:gerarArquivosMapa,decidirDownload:decidirDownload,crc32:crc32,criarZipStore:criarZipStore};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
root.KloneMapa=api;
})(typeof window!=="undefined"?window:globalThis);
