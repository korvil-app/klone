import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="sem-plagio",categoria="seguranca",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:seguranca:sem-plagio",[]);h.push(registro);salvar("klone:seguranca:sem-plagio",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"sem plagio: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:seguranca:sem-plagio",[])}
