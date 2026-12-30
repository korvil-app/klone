import {buscarGithubAberto} from "./nucleo.js";
export async function procurar(){return (await buscarGithubAberto("clonar e recriar personalizado")).filter(x=>x.aprovado)}
// Importar ao repo exige token so no aparelho/PC ou Actions; nunca chave no codigo.
