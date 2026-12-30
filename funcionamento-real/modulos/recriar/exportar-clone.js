import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="exportar-clone",categoria="recriar",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:recriar:exportar-clone",[]);h.push(registro);salvar("klone:recriar:exportar-clone",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"exportar clone: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:recriar:exportar-clone",[])}
