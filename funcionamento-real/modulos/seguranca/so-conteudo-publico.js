import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="so-conteudo-publico",categoria="seguranca",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:seguranca:so-conteudo-publico",[]);h.push(registro);salvar("klone:seguranca:so-conteudo-publico",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"so conteudo publico: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:seguranca:so-conteudo-publico",[])}
