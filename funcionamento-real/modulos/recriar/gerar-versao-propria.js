import {salvar,ler,corrigirTexto,identificarArquivo} from "../../nucleo.js";
export const funcao="gerar-versao-propria",categoria="recriar",dona="K-LONE";
export function executar(entrada=""){const texto=corrigirTexto(entrada);const registro={funcao,categoria,dona,entrada:texto,quando:new Date().toISOString(),arquivo:identificarArquivo(funcao+".txt",texto)};const h=ler("klone:recriar:gerar-versao-propria",[]);h.push(registro);salvar("klone:recriar:gerar-versao-propria",h.slice(-200));return{ok:true,dona,categoria,funcao,resultado:"gerar versao propria: "+(texto||"pronto"),registro}}
export function historico(){return ler("klone:recriar:gerar-versao-propria",[])}
