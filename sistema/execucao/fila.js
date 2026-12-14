// Fila de execução com progresso
async function filaKLone(itens,fn,progresso){const saida=[];for(let i=0;i<itens.length;i++){saida.push(await fn(itens[i]));if(progresso)progresso(Math.round((i+1)/itens.length*100));}return saida;}
