// K-LONE extrator em TypeScript
const url: string = process.argv[2] ?? 'https://example.com';
const texto: string = await (await fetch('https://r.jina.ai/' + url)).text();
console.log(texto.slice(0, 4000));
