import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="mapa-paginas",categoria="analisar",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:analisar:mapa-paginas",[]);h.push(registro);salvar("klone:analisar:mapa-paginas",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"mapa paginas: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:analisar:mapa-paginas",[])}
