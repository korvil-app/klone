import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="extrair-textos",categoria="clonar",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:clonar:extrair-textos",[]);h.push(registro);salvar("klone:clonar:extrair-textos",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"extrair textos: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:clonar:extrair-textos",[])}
