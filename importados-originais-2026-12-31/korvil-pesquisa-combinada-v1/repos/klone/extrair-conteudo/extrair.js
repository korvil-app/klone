// K-LONE — dono da extração. Extrai estrutura e limpa; recriar/resumir é com o Kai, sem plágio.
export function extrairConteudo(html, url = '') {
  const textoBruto = String(html || '');
  let titulo = '';
  let texto = '';
  let links = [];
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(textoBruto, 'text/html');
    titulo = (doc.querySelector('title') || {}).textContent || '';
    doc.querySelectorAll('script,style,nav,footer,header,aside,form').forEach(el => el.remove());
    texto = (doc.body ? doc.body.textContent : '').replace(/\s+/g, ' ').trim();
    links = Array.from(doc.querySelectorAll('a[href]')).slice(0, 30).map(a => ({ texto: a.textContent.trim(), url: a.href }));
  } else {
    titulo = (textoBruto.match(/<title[^>]*>([^<]+)/i) || [])[1] || '';
    texto = textoBruto.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return { titulo: titulo.trim(), url, texto: texto.slice(0, 12000), links, caracteres: texto.length };
}
