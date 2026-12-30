import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="conferir-licenca-clone",categoria="seguranca",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:seguranca:conferir-licenca-clone",[]);h.push(registro);salvar("klone:seguranca:conferir-licenca-clone",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"conferir licenca clone: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:seguranca:conferir-licenca-clone",[])}
