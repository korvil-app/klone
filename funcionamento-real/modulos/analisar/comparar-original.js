import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="comparar-original",categoria="analisar",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:analisar:comparar-original",[]);h.push(registro);salvar("klone:analisar:comparar-original",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"comparar original: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:analisar:comparar-original",[])}
