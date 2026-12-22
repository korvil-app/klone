// K-LONE extensão — lê a aba atual (já logada) sem sair do navegador do dono
(() => {
  const links = [...document.querySelectorAll("a[href]")].slice(0, 300)
    .map(a => ({ texto: (a.innerText || "").trim().slice(0, 160), href: a.href }));
  const textos = [...document.querySelectorAll("h1,h2,h3,p,li")].slice(0, 200)
    .map(e => e.innerText.trim()).filter(t => t.length > 25);
  return { url: location.href, titulo: document.title,
           html: document.documentElement.outerHTML.slice(0, 4000000), links, textos };
})()
