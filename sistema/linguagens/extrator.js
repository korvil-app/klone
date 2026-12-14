// K-LONE extrator em Node
const url=process.argv[2]||'https://example.com';
fetch('https://r.jina.ai/'+url).then(r=>r.text()).then(t=>console.log(t.slice(0,4000)));
