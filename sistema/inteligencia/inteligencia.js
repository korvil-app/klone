// Inteligência: escolhe a estratégia conforme a entrada
function estrategiaKLone(entrada){if(/\.zip$/i.test(entrada))return'zip';if(/^https?:\/\//.test(entrada))return entrada.split('/').length>4?'pagina':'site';if(entrada.includes('<html'))return'codigo';return'ideia';}
