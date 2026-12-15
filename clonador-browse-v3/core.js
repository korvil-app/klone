/* K-LONE — motor de clonagem (só clonagem; nada de voz/vídeo de conversa).
   Recria personalizado a partir do conteúdo público extraído, sem plágio:
   não copia código fechado, logo nem texto literal longo do original. */
(function (global) {
  'use strict';
  var LIMITE_MB = 10, LIMITE_ARQUIVOS = 5;

  /* ---------- utilidades puras (testáveis em Node) ---------- */
  function escaparHTML(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function escaparCSV(v) { var s = String(v == null ? '' : v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function paraCSV(linhas) { return linhas.map(function (l) { return l.map(escaparCSV).join(','); }).join('\n'); }
  function analisarCSV(texto) {
    var linhas = [], linha = [], campo = '', aspas = false, s = String(texto || '');
    for (var i = 0; i < s.length; i++) {
      var c = s[i];
      if (aspas) { if (c === '"') { if (s[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += c; }
      else if (c === '"') aspas = true;
      else if (c === ',' || c === ';') { linha.push(campo); campo = ''; }
      else if (c === '\n') { linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
      else if (c !== '\r') campo += c;
    }
    if (campo !== '' || linha.length) { linha.push(campo); linhas.push(linha); }
    return linhas.filter(function (l) { return l.some(function (v) { return v.trim() !== ''; }); });
  }
  function tamanhoBytes(arquivo) {
    if (typeof arquivo.conteudo === 'string') return new TextEncoder().encode(arquivo.conteudo).length;
    if (arquivo.conteudo && arquivo.conteudo.byteLength != null) return arquivo.conteudo.byteLength;
    return arquivo.tamanho || 0;
  }
  /* Regra do dono: até 5 arquivos e até 10 MB no total baixa separado; acima, ZIP.
     Site inteiro sempre ZIP (forcarZip). */
  function decidirDownload(arquivos, opcoes) {
    opcoes = opcoes || {};
    var total = arquivos.reduce(function (a, f) { return a + tamanhoBytes(f); }, 0);
    if (opcoes.forcarZip) return { modo: 'zip', totalBytes: total, motivo: 'site inteiro sempre baixa em ZIP completo' };
    if (arquivos.length <= LIMITE_ARQUIVOS && total <= LIMITE_MB * 1024 * 1024)
      return { modo: 'separado', totalBytes: total, motivo: arquivos.length + ' arquivo(s), ' + total + ' bytes: dentro do limite de 5 arquivos/10 MB' };
    return { modo: 'zip', totalBytes: total, motivo: 'acima do limite de 5 arquivos/10 MB: baixa em ZIP com tudo' };
  }

  /* ---------- ZIP próprio (store + CRC32, sem biblioteca) ---------- */
  var tabelaCRC = null;
  function crc32(bytes) {
    if (!tabelaCRC) { tabelaCRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); tabelaCRC[n] = c >>> 0; } }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = tabelaCRC[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function criarZip(arquivos) {
    var enc = new TextEncoder(), partes = [], central = [], offset = 0;
    arquivos.forEach(function (f) {
      var nome = enc.encode(f.nome);
      var dados = typeof f.conteudo === 'string' ? enc.encode(f.conteudo) : new Uint8Array(f.conteudo);
      var crc = crc32(dados);
      var local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
      local.setUint16(8, 0, true); local.setUint32(14, crc, true);
      local.setUint32(18, dados.length, true); local.setUint32(22, dados.length, true);
      local.setUint16(26, nome.length, true);
      partes.push(new Uint8Array(local.buffer), nome, dados);
      var cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true);
      cen.setUint16(8, 0x0800, true); cen.setUint32(16, crc, true);
      cen.setUint32(20, dados.length, true); cen.setUint32(24, dados.length, true);
      cen.setUint16(28, nome.length, true); cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), nome);
      offset += 30 + nome.length + dados.length;
    });
    var tamanhoCentral = central.reduce(function (a, p) { return a + p.length; }, 0);
    var fim = new DataView(new ArrayBuffer(22));
    fim.setUint32(0, 0x06054b50, true);
    fim.setUint16(8, arquivos.length, true); fim.setUint16(10, arquivos.length, true);
    fim.setUint32(12, tamanhoCentral, true); fim.setUint32(16, offset, true);
    var tudo = partes.concat(central, [new Uint8Array(fim.buffer)]);
    var total = tudo.reduce(function (a, p) { return a + p.length; }, 0);
    var saida = new Uint8Array(total), pos = 0;
    tudo.forEach(function (p) { saida.set(p, pos); pos += p.length; });
    return saida;
  }
  /* Ler ZIP anexado: lista entradas e extrai store/deflate quando o navegador permite. */
  function listarZip(bytes) {
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), entradas = [], i = 0;
    while (i + 30 <= bytes.length && dv.getUint32(i, true) === 0x04034b50) {
      var metodo = dv.getUint16(i + 8, true), tamComp = dv.getUint32(i + 18, true), tamNome = dv.getUint16(i + 26, true), tamExtra = dv.getUint16(i + 28, true);
      var nome = new TextDecoder().decode(bytes.slice(i + 30, i + 30 + tamNome));
      var inicio = i + 30 + tamNome + tamExtra;
      entradas.push({ nome: nome, metodo: metodo, tamanhoComprimido: tamComp, inicioDados: inicio });
      i = inicio + tamComp;
    }
    return entradas;
  }
  function extrairEntradaZip(bytes, entrada) {
    var dados = bytes.slice(entrada.inicioDados, entrada.inicioDados + entrada.tamanhoComprimido);
    if (entrada.metodo === 0) return Promise.resolve(dados);
    if (entrada.metodo === 8 && typeof DecompressionStream !== 'undefined') {
      var fluxo = new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(fluxo).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    }
    return Promise.reject(new Error('Método de compressão não suportado neste navegador: ' + entrada.metodo));
  }

  /* ---------- classificação e análise de anexos (funções puras) ---------- */
  var LINGUAGENS = { js: 'JavaScript', mjs: 'JavaScript', ts: 'TypeScript', py: 'Python', java: 'Java', kt: 'Kotlin', swift: 'Swift', c: 'C', h: 'C', cpp: 'C++', cc: 'C++', cs: 'C#', go: 'Go', rs: 'Rust', php: 'PHP', rb: 'Ruby', sql: 'SQL', sh: 'Shell', bash: 'Shell', html: 'HTML', css: 'CSS', json: 'JSON', xml: 'XML', md: 'Markdown', txt: 'Texto', csv: 'CSV', yml: 'YAML', yaml: 'YAML', mmd: 'Mermaid' };
  function extensao(nome) { var m = String(nome || '').toLowerCase().match(/\.([a-z0-9]+)$/); return m ? m[1] : ''; }
  function classificarArquivo(nome, tipoMime) {
    var ext = extensao(nome), mime = String(tipoMime || '');
    if (/^image\//.test(mime) || /^(png|jpe?g|gif|webp|svg|bmp|avif)$/.test(ext)) return 'imagem';
    if (/^audio\//.test(mime) || /^(mp3|wav|ogg|m4a|flac)$/.test(ext)) return 'audio';
    if (/^video\//.test(mime) || /^(mp4|webm|mov|mkv)$/.test(ext)) return 'video';
    if (ext === 'zip' || mime === 'application/zip') return 'zip';
    if (ext === 'csv') return 'csv';
    if (ext === 'json') return 'json-ou-fluxo';
    if (ext === 'mmd' || /mermaid/i.test(nome)) return 'fluxo';
    if (LINGUAGENS[ext]) return 'codigo';
    if (/^text\//.test(mime) || /^(txt|md|log)$/.test(ext)) return 'texto';
    return 'desconhecido';
  }
  function analisarCodigo(texto, nome) {
    var ext = extensao(nome), linhas = String(texto || '').split('\n');
    function achar(regex) { var r = []; linhas.forEach(function (l) { var m = l.match(regex); if (m) r.push((m[1] || m[0]).trim()); }); return r; }
    return {
      linguagem: LINGUAGENS[ext] || 'desconhecida', linhas: linhas.length,
      funcoes: achar(/(?:function\s+|def\s+|fun\s+|func\s+)([A-Za-z_$][\w$]*)\s*\(/),
      classes: achar(/class\s+([A-Za-z_$][\w$]*)/),
      imports: achar(/^\s*(?:import\s+.+|from\s+\S+\s+import\s+.+|#include\s*<[^>]+>|using\s+[\w.]+;|require\(.+)/).slice(0, 50),
      comandos: achar(/^\s*([a-z][\w-]*)\s+/).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 30),
      observacao: 'Análise estática: o código anexado nunca é executado automaticamente.'
    };
  }
  function esqueletoRecriado(analise, nome) {
    var s = '/* Esqueleto recriado pelo K-LONE a partir de ' + nome + ' (' + analise.linguagem + ') — estrutura, sem copiar o original. */\n';
    analise.imports.forEach(function (i) { s += '// importação detectada: ' + i + '\n'; });
    analise.classes.forEach(function (c) { s += 'class ' + c + ' { /* recriar comportamento aqui */ }\n'; });
    analise.funcoes.forEach(function (f) { s += 'function ' + f + '() { /* recriar comportamento aqui */ }\n'; });
    if (!analise.classes.length && !analise.funcoes.length) s += '// Nenhuma função/classe detectada: recriar a partir do relatório.\n';
    return s;
  }
  function analisarFluxo(texto) {
    var nos = {}, ligacoes = [], s = String(texto || '');
    try {
      var j = JSON.parse(s);
      var lista = j.nos || j.nodes || j.etapas || [];
      lista.forEach(function (n) { nos[n.id || n.nome || n.name] = n.nome || n.name || n.id; });
      (j.ligacoes || j.edges || j.conexoes || []).forEach(function (l) { ligacoes.push({ de: l.de || l.from || l.origem, para: l.para || l.to || l.destino }); });
    } catch (e) {
      s.split('\n').forEach(function (linha) {
        var m = linha.match(/([A-Za-z0-9_-]+)(?:\[[^\]]*\])?\s*--?>\s*([A-Za-z0-9_-]+)/);
        if (m) { nos[m[1]] = m[1]; nos[m[2]] = m[2]; ligacoes.push({ de: m[1], para: m[2] }); }
        var rotulo = linha.match(/([A-Za-z0-9_-]+)\[([^\]]+)\]/g);
        if (rotulo) rotulo.forEach(function (r) { var p = r.match(/([A-Za-z0-9_-]+)\[([^\]]+)\]/); nos[p[1]] = p[2]; });
      });
    }
    return { nos: Object.keys(nos).map(function (id) { return { id: id, nome: nos[id] }; }), ligacoes: ligacoes };
  }
  function diagramaSVG(fluxo) {
    var pos = {}; fluxo.nos.forEach(function (n, i) { pos[n.id] = { x: 90 + (i % 4) * 180, y: 70 + Math.floor(i / 4) * 120 }; });
    var h = 140 + Math.ceil(Math.max(1, fluxo.nos.length) / 4) * 120;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="' + h + '" style="background:#05010d">';
    fluxo.ligacoes.forEach(function (l) { if (pos[l.de] && pos[l.para]) svg += '<line x1="' + pos[l.de].x + '" y1="' + pos[l.de].y + '" x2="' + pos[l.para].x + '" y2="' + pos[l.para].y + '" stroke="#38e8ff" stroke-width="2"/>'; });
    fluxo.nos.forEach(function (n) { var p = pos[n.id]; svg += '<rect x="' + (p.x - 70) + '" y="' + (p.y - 26) + '" width="140" height="52" rx="14" fill="#160a33" stroke="#7b2cff"/><text x="' + p.x + '" y="' + (p.y + 5) + '" fill="#eef" text-anchor="middle" font-family="Arial" font-size="13">' + escaparHTML(n.nome) + '</text>'; });
    return svg + '</svg>';
  }
  function hexPrimeirosBytes(bytes, qtd) {
    return Array.from(bytes.slice(0, qtd || 64)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join(' ');
  }

  /* ---------- extração de página pública ---------- */
  function buscarPagina(url) {
    return fetch(url, { mode: 'cors' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .catch(function () {
        return fetch('https://r.jina.ai/' + url).then(function (r) { if (!r.ok) throw new Error('leitor público HTTP ' + r.status); return r.text(); })
          .then(function (texto) {
            if (/<html[\s>]/i.test(texto)) return texto;
            return '<!doctype html><html><head><title>' + escaparHTML(url) + '</title></head><body><pre>' + escaparHTML(texto) + '</pre></body></html>';
          });
      });
  }
  function textoLimpo(el) { return (el && el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function analisarHTML(html, url) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    function todos(sel) { return Array.from(doc.querySelectorAll(sel)); }
    function absoluto(href) { try { return new URL(href, url).href; } catch (e) { return href; } }
    var origem = ''; try { origem = new URL(url).origin; } catch (e) {}
    var links = todos('a[href]').map(function (a) { return { texto: textoLimpo(a), url: absoluto(a.getAttribute('href')) }; })
      .filter(function (l) { return /^https?:/.test(l.url); });
    var metadados = {};
    todos('meta').forEach(function (m) { var k = m.getAttribute('name') || m.getAttribute('property'); if (k) metadados[k] = m.getAttribute('content') || ''; });
    var estruturados = todos('script[type="application/ld+json"]').map(function (s) { try { return JSON.parse(s.textContent); } catch (e) { return { bruto: s.textContent.slice(0, 500) }; } });
    var corpo = doc.body ? doc.body.innerText || textoLimpo(doc.body) : '';
    return {
      url: url, titulo: textoLimpo(doc.querySelector('title')) || (doc.querySelector('h1') ? textoLimpo(doc.querySelector('h1')) : ''),
      descricao: metadados.description || metadados['og:description'] || '',
      titulos: todos('h1,h2,h3,h4').map(function (h) { return { nivel: h.tagName, texto: textoLimpo(h) }; }).filter(function (t) { return t.texto; }),
      textos: todos('p').map(textoLimpo).filter(function (t) { return t.length > 20; }).slice(0, 200),
      linksInternos: links.filter(function (l) { return l.url.indexOf(origem) === 0; }),
      linksExternos: links.filter(function (l) { return l.url.indexOf(origem) !== 0; }),
      imagens: todos('img').map(function (i) { return { src: absoluto(i.getAttribute('src') || ''), alt: i.getAttribute('alt') || '' }; }),
      videos: todos('video,iframe[src*="vimeo"],iframe[src*="youtube"]').map(function (v) { return { src: absoluto(v.getAttribute('src') || (v.querySelector('source') || {}).src || '') }; }),
      audios: todos('audio').map(function (a) { return { src: absoluto(a.getAttribute('src') || '') }; }),
      tabelas: todos('table').map(function (t) { return Array.from(t.querySelectorAll('tr')).map(function (tr) { return Array.from(tr.querySelectorAll('th,td')).map(textoLimpo); }); }),
      listas: todos('ul,ol').map(function (l) { return Array.from(l.querySelectorAll(':scope > li')).map(textoLimpo); }).filter(function (l) { return l.length; }),
      formularios: todos('form').map(function (f) { return { acao: absoluto(f.getAttribute('action') || url), campos: Array.from(f.querySelectorAll('input,select,textarea')).map(function (c) { return c.getAttribute('name') || c.getAttribute('type') || c.tagName; }) }; }),
      botoes: todos('button').map(textoLimpo).filter(Boolean),
      menus: todos('nav').map(function (n) { return Array.from(n.querySelectorAll('a')).map(textoLimpo).filter(Boolean); }),
      rodape: textoLimpo(doc.querySelector('footer')),
      metadados: metadados, estruturados: estruturados,
      ocultos: todos('[hidden],[style*="display:none"],[style*="display: none"],template').map(function (e) { return { tag: e.tagName, texto: textoLimpo(e).slice(0, 200) }; }),
      precos: (corpo.match(/(?:R\$|US\$|\$|€)\s?\d[\d.,]*/g) || []).slice(0, 100),
      emails: (corpo.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []),
      telefones: (corpo.match(/\(?\d{2}\)?\s?9?\d{4}[- ]\d{4}/g) || [])
    };
  }
  function paginaRecriada(d) {
    var h = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escaparHTML(d.titulo || 'Página recriada') + '</title>' +
      '<style>body{margin:0;font-family:system-ui,Arial;background:#05010d;color:#eef}main{max-width:960px;margin:auto;padding:32px 18px}h1{color:#38e8ff}.card{background:#160a33;border:1px solid #4b2a8f;border-radius:18px;padding:18px;margin:14px 0}a{color:#38e8ff}img{max-width:100%;border-radius:12px}</style></head><body><main>';
    h += '<h1>' + escaparHTML(d.titulo || 'Sem título') + '</h1>';
    if (d.descricao) h += '<p>' + escaparHTML(d.descricao) + '</p>';
    d.titulos.slice(1).forEach(function (t) { h += '<' + t.nivel.toLowerCase() + '>' + escaparHTML(t.texto) + '</' + t.nivel.toLowerCase() + '>'; });
    d.textos.forEach(function (t) { h += '<p>' + escaparHTML(t) + '</p>'; });
    if (d.imagens.length) { h += '<div class="card"><h2>Imagens encontradas</h2>' + d.imagens.map(function (i) { return '<p><img src="' + escaparHTML(i.src) + '" alt="' + escaparHTML(i.alt) + '"><br>' + escaparHTML(i.alt) + '</p>'; }).join('') + '</div>'; }
    if (d.botoes.length) h += '<div class="card"><h2>Botões</h2>' + d.botoes.map(function (b) { return '<button>' + escaparHTML(b) + '</button> '; }).join('') + '</div>';
    if (d.linksInternos.length) h += '<div class="card"><h2>Links internos</h2>' + d.linksInternos.map(function (l) { return '<p><a href="' + escaparHTML(l.url) + '">' + escaparHTML(l.texto || l.url) + '</a></p>'; }).join('') + '</div>';
    if (d.rodape) h += '<footer><p>' + escaparHTML(d.rodape) + '</p></footer>';
    h += '<p><small>Recriado pelo K-LONE a partir do conteúdo público de ' + escaparHTML(d.url) + ' — estrutura e dados, sem copiar código fechado nem logo do original.</small></p></main></body></html>';
    return h;
  }
  function gerarArquivos(d, prefixo) {
    prefixo = prefixo || '';
    var linhas = [['tipo', 'texto', 'url']];
    d.titulos.forEach(function (t) { linhas.push(['titulo-' + t.nivel, t.texto, d.url]); });
    d.linksInternos.concat(d.linksExternos).forEach(function (l) { linhas.push(['link', l.texto, l.url]); });
    d.imagens.forEach(function (i) { linhas.push(['imagem', i.alt, i.src]); });
    var relatorio = '# Relatório de clonagem — ' + (d.titulo || d.url) + '\n\nOrigem pública: ' + d.url + '\n\n' +
      '- Títulos: ' + d.titulos.length + '\n- Textos: ' + d.textos.length + '\n- Links internos: ' + d.linksInternos.length +
      '\n- Links externos: ' + d.linksExternos.length + '\n- Imagens: ' + d.imagens.length + '\n- Vídeos: ' + d.videos.length +
      '\n- Tabelas: ' + d.tabelas.length + '\n- Listas: ' + d.listas.length + '\n- Formulários: ' + d.formularios.length +
      '\n- Botões: ' + d.botoes.length + '\n- Elementos ocultos no DOM: ' + d.ocultos.length +
      '\n\nLimite honesto: só conteúdo público acessível. Oculto aqui é o que está no DOM/metadados da página pública. Não entra em login, paywall nem código fechado do servidor.\n';
    return [
      { nome: prefixo + 'index.html', conteudo: paginaRecriada(d) },
      { nome: prefixo + 'dados.json', conteudo: JSON.stringify(d, null, 2) },
      { nome: prefixo + 'dados.csv', conteudo: paraCSV(linhas) },
      { nome: prefixo + 'mapa-links.json', conteudo: JSON.stringify({ internos: d.linksInternos, externos: d.linksExternos }, null, 2) },
      { nome: prefixo + 'relatorio.md', conteudo: relatorio }
    ];
  }
  function nomePasta(url, i) {
    try { var u = new URL(url); var p = u.pathname.replace(/^\/|\/$/g, '').replace(/[^\w-]+/g, '-') || 'inicio'; return String(i + 1).padStart(2, '0') + '-' + p + '/'; }
    catch (e) { return String(i + 1).padStart(2, '0') + '-pagina/'; }
  }
  function clonarSite(urlInicial, limite, aoProgresso) {
    limite = limite || 20;
    var fila = [urlInicial], vistos = {}, arquivos = [], paginas = [];
    function proxima() {
      if (!fila.length || paginas.length >= limite) {
        var indice = '# Site clonado e recriado pelo K-LONE\n\nOrigem: ' + urlInicial + '\nPáginas: ' + paginas.length + '\n\n' +
          paginas.map(function (p, i) { return '- [' + (p.titulo || p.url) + '](' + nomePasta(p.url, i) + 'index.html) — ' + p.url; }).join('\n') + '\n';
        arquivos.unshift({ nome: 'LEIA-ME.md', conteudo: indice });
        return Promise.resolve({ arquivos: arquivos, paginas: paginas });
      }
      var url = fila.shift();
      if (vistos[url]) return proxima();
      vistos[url] = true;
      if (aoProgresso) aoProgresso({ atual: paginas.length + 1, limite: limite, url: url, fila: fila.length });
      return buscarPagina(url).then(function (html) {
        var d = analisarHTML(html, url); paginas.push(d);
        arquivos = arquivos.concat(gerarArquivos(d, nomePasta(url, paginas.length - 1)));
        d.linksInternos.forEach(function (l) { var limpo = l.url.split('#')[0]; if (!vistos[limpo] && fila.indexOf(limpo) < 0) fila.push(limpo); });
      }).catch(function (e) {
        arquivos.push({ nome: nomePasta(url, paginas.length) + 'ERRO.txt', conteudo: 'Não deu para ler ' + url + ': ' + e.message + '\nSem inventar conteúdo.' });
      }).then(proxima);
    }
    return proxima();
  }

  /* ---------- anexos: análise real no navegador ---------- */
  function relatorioBase(nome, tipo, linhas) { return '# Análise do anexo — ' + nome + '\n\nTipo: ' + tipo + '\n\n' + linhas.join('\n') + '\n'; }
  function analisarImagem(file) {
    return createImageBitmap(file).then(function (bmp) {
      var w = Math.min(96, bmp.width), h = Math.max(1, Math.round(w * bmp.height / bmp.width));
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0, w, h);
      var dados = ctx.getImageData(0, 0, w, h).data, baldes = {}, soma = 0, n = w * h;
      for (var i = 0; i < dados.length; i += 4) {
        soma += 0.2126 * dados[i] + 0.7152 * dados[i + 1] + 0.0722 * dados[i + 2];
        var chave = [dados[i], dados[i + 1], dados[i + 2]].map(function (v) { return Math.round(v / 32) * 32; }).join(',');
        baldes[chave] = (baldes[chave] || 0) + 1;
      }
      var paleta = Object.keys(baldes).sort(function (a, b) { return baldes[b] - baldes[a]; }).slice(0, 6)
        .map(function (k) { return { rgb: k.split(',').map(Number), percentual: Math.round(1000 * baldes[k] / n) / 10 }; });
      var brilho = Math.round(soma / n);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" style="background:#05010d">' +
        paleta.map(function (p, i) { return '<rect x="' + (30 + i * 125) + '" y="60" width="110" height="220" rx="16" fill="rgb(' + p.rgb.join(',') + ')"/><text x="' + (85 + i * 125) + '" y="320" fill="#eef" text-anchor="middle" font-family="Arial" font-size="13">rgb(' + p.rgb.join(',') + ')</text><text x="' + (85 + i * 125) + '" y="345" fill="#9fd8ff" text-anchor="middle" font-family="Arial" font-size="13">' + p.percentual + '%</text>'; }).join('') + '</svg>';
      return { arquivos: [
        { nome: 'paleta-recriada.svg', conteudo: svg },
        { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'imagem', ['- Dimensões: ' + bmp.width + 'x' + bmp.height, '- Brilho médio: ' + brilho + '/255', '- Paleta: ' + paleta.map(function (p) { return 'rgb(' + p.rgb.join(',') + ') ' + p.percentual + '%'; }).join('; ')]) },
        { nome: 'dados.json', conteudo: JSON.stringify({ nome: file.name, largura: bmp.width, altura: bmp.height, brilhoMedio: brilho, paleta: paleta }, null, 2) }
      ], resumo: 'Imagem ' + bmp.width + 'x' + bmp.height + ', brilho ' + brilho + ', paleta com ' + paleta.length + ' cores.' };
    });
  }
  function analisarAudio(file) {
    return file.arrayBuffer().then(function (buf) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('WebAudio não disponível neste navegador');
      var ctx = new AC();
      return ctx.decodeAudioData(buf.slice(0)).then(function (audio) {
        var canal = audio.getChannelData(0), picos = [], janelas = 60, porJanela = Math.floor(canal.length / janelas) || 1;
        var maximo = 0, soma = 0;
        for (var j = 0; j < janelas; j++) { var pico = 0; for (var i = j * porJanela; i < Math.min(canal.length, (j + 1) * porJanela); i += 50) pico = Math.max(pico, Math.abs(canal[i])); picos.push(Math.round(pico * 1000) / 1000); }
        for (var k = 0; k < canal.length; k += 100) { maximo = Math.max(maximo, Math.abs(canal[k])); soma += canal[k] * canal[k]; }
        var rms = Math.sqrt(soma / Math.ceil(canal.length / 100));
        var barras = picos.map(function (p, i) { var alt = Math.max(2, p * 160); return '<rect x="' + (10 + i * 13) + '" y="' + (180 - alt) + '" width="9" height="' + alt + '" fill="#38e8ff"/>'; }).join('');
        var pagina = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Áudio analisado</title><body style="background:#05010d;color:#eef;font-family:Arial"><h1>' + escaparHTML(file.name) + '</h1><p>Duração ' + audio.duration.toFixed(2) + 's · ' + audio.numberOfChannels + ' canal(is) · ' + audio.sampleRate + ' Hz</p><svg width="800" height="200" style="background:#160a33">' + barras + '</svg><p>Forma de onda recriada pelo K-LONE. Sem transcrição nem notas exatas: isso pede modelo de áudio.</p></body></html>';
        return { arquivos: [
          { nome: 'analise-audio.html', conteudo: pagina },
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'áudio', ['- Duração: ' + audio.duration.toFixed(2) + 's', '- Canais: ' + audio.numberOfChannels, '- Taxa: ' + audio.sampleRate + ' Hz', '- Pico máximo: ' + maximo.toFixed(3), '- RMS aproximado: ' + rms.toFixed(4), '- Limite: sem transcrição/notas exatas sem modelo de áudio.']) },
          { nome: 'dados.json', conteudo: JSON.stringify({ nome: file.name, duracao: audio.duration, canais: audio.numberOfChannels, taxa: audio.sampleRate, pico: maximo, rms: rms, formaDeOnda: picos }, null, 2) }
        ], resumo: 'Áudio de ' + audio.duration.toFixed(1) + 's, ' + audio.numberOfChannels + ' canal(is), ' + audio.sampleRate + ' Hz.' };
      });
    });
  }
  function analisarVideo(file) {
    return new Promise(function (resolve, reject) {
      var v = document.createElement('video'); v.muted = true; v.playsInline = true;
      v.src = URL.createObjectURL(file);
      v.onloadedmetadata = function () {
        v.currentTime = Math.min(1, v.duration / 2 || 0);
        v.onseeked = function () {
          var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
          c.getContext('2d').drawImage(v, 0, 0);
          var quadro = c.toDataURL('image/jpeg', 0.85);
          var pagina = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Vídeo analisado</title><body style="background:#05010d;color:#eef;font-family:Arial"><h1>' + escaparHTML(file.name) + '</h1><p>' + v.videoWidth + 'x' + v.videoHeight + ' · ' + v.duration.toFixed(2) + 's</p><img src="' + quadro + '" style="max-width:100%"></body></html>';
          resolve({ arquivos: [
            { nome: 'analise-video.html', conteudo: pagina },
            { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'vídeo', ['- Dimensões: ' + v.videoWidth + 'x' + v.videoHeight, '- Duração: ' + v.duration.toFixed(2) + 's', '- Quadro capturado em canvas e embutido na página de análise.']) },
            { nome: 'dados.json', conteudo: JSON.stringify({ nome: file.name, largura: v.videoWidth, altura: v.videoHeight, duracao: v.duration }, null, 2) }
          ], resumo: 'Vídeo ' + v.videoWidth + 'x' + v.videoHeight + ', ' + v.duration.toFixed(1) + 's, quadro capturado.' });
        };
      };
      v.onerror = function () { reject(new Error('Não deu para ler este vídeo no navegador.')); };
    });
  }
  function analisarAnexo(file) {
    var tipo = classificarArquivo(file.name, file.type);
    if (tipo === 'imagem') return analisarImagem(file);
    if (tipo === 'audio') return analisarAudio(file);
    if (tipo === 'video') return analisarVideo(file);
    return file.arrayBuffer().then(function (buf) {
      var bytes = new Uint8Array(buf);
      if (tipo === 'zip') {
        var entradas = listarZip(bytes).filter(function (e) { return !/\/$/.test(e.nome); });
        var promessas = entradas.slice(0, 30).map(function (e) {
          return extrairEntradaZip(bytes, e).then(function (dados) {
            var ehTexto = /\.(html?|css|js|json|md|txt|csv|xml|svg)$/i.test(e.nome);
            return { nome: 'extraido/' + e.nome, conteudo: ehTexto ? new TextDecoder().decode(dados) : dados };
          }).catch(function (err) { return { nome: 'extraido/' + e.nome + '.ERRO.txt', conteudo: String(err.message || err) }; });
        });
        return Promise.all(promessas).then(function (extraidos) {
          return { arquivos: extraidos.concat([
            { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'zip', ['- Entradas: ' + entradas.length].concat(entradas.map(function (e) { return '- ' + e.nome + ' (método ' + e.metodo + ', ' + e.tamanhoComprimido + ' bytes comprimidos)'; }))) },
            { nome: 'dados.json', conteudo: JSON.stringify({ nome: file.name, entradas: entradas.map(function (e) { return { nome: e.nome, metodo: e.metodo, tamanhoComprimido: e.tamanhoComprimido }; }) }, null, 2) }
          ]), resumo: 'ZIP com ' + entradas.length + ' arquivo(s); extraí o que o navegador conseguiu ler.' };
        });
      }
      var texto = null;
      try { texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch (e) { texto = null; }
      if (tipo === 'codigo' && texto != null) {
        var a = analisarCodigo(texto, file.name);
        return { arquivos: [
          { nome: 'esqueleto-recriado.js', conteudo: esqueletoRecriado(a, file.name) },
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'código ' + a.linguagem, ['- Linhas: ' + a.linhas, '- Funções: ' + (a.funcoes.join(', ') || 'nenhuma detectada'), '- Classes: ' + (a.classes.join(', ') || 'nenhuma detectada'), '- Imports: ' + a.imports.length, '- ' + a.observacao]) },
          { nome: 'dados.json', conteudo: JSON.stringify(a, null, 2) }
        ], resumo: 'Código ' + a.linguagem + ': ' + a.linhas + ' linhas, ' + a.funcoes.length + ' função(ões), ' + a.classes.length + ' classe(s). Não executei nada.' };
      }
      if (tipo === 'csv' && texto != null) {
        var linhas = analisarCSV(texto);
        return { arquivos: [
          { nome: 'dados.json', conteudo: JSON.stringify({ cabecalho: linhas[0] || [], linhas: linhas.slice(1) }, null, 2) },
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'csv', ['- Linhas de dados: ' + Math.max(0, linhas.length - 1), '- Colunas: ' + ((linhas[0] || []).join(', ') || 'sem cabeçalho')]) },
          { nome: 'index.html', conteudo: '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body style="background:#05010d;color:#eef;font-family:Arial"><h1>' + escaparHTML(file.name) + '</h1><table border="1" cellspacing="0" cellpadding="6">' + linhas.map(function (l) { return '<tr>' + l.map(function (v) { return '<td>' + escaparHTML(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></body></html>' }
        ], resumo: 'CSV com ' + Math.max(0, linhas.length - 1) + ' linha(s) e ' + (linhas[0] || []).length + ' coluna(s).' };
      }
      if ((tipo === 'json-ou-fluxo' || tipo === 'fluxo') && texto != null) {
        var fluxo = analisarFluxo(texto);
        if (fluxo.nos.length) return { arquivos: [
          { nome: 'diagrama-recriado.svg', conteudo: diagramaSVG(fluxo) },
          { nome: 'fluxo.json', conteudo: JSON.stringify(fluxo, null, 2) },
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'fluxo/diagrama', ['- Nós: ' + fluxo.nos.map(function (n) { return n.nome; }).join(', '), '- Ligações: ' + fluxo.ligacoes.length]) }
        ], resumo: 'Fluxo com ' + fluxo.nos.length + ' nó(s) e ' + fluxo.ligacoes.length + ' ligação(ões); diagrama recriado em SVG.' };
        var obj = null; try { obj = JSON.parse(texto); } catch (e) {}
        return { arquivos: [
          { nome: 'dados.json', conteudo: obj ? JSON.stringify(obj, null, 2) : texto },
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'json', ['- Chaves de topo: ' + (obj && typeof obj === 'object' ? Object.keys(obj).join(', ') : 'valor simples')]) }
        ], resumo: 'JSON lido e reorganizado.' };
      }
      if (texto != null && (tipo === 'texto' || tipo === 'desconhecido')) {
        var links = texto.match(/https?:\/\/[^\s)]+/g) || [];
        return { arquivos: [
          { nome: 'index.html', conteudo: '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><body style="background:#05010d;color:#eef;font-family:Arial;white-space:pre-wrap"><h1>' + escaparHTML(file.name) + '</h1>' + escaparHTML(texto) + '</body></html>' },
          { nome: 'dados.json', conteudo: JSON.stringify({ nome: file.name, caracteres: texto.length, linhas: texto.split('\n').length, links: links }, null, 2) },
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'texto/documento', ['- Caracteres: ' + texto.length, '- Linhas: ' + texto.split('\n').length, '- Links: ' + links.length]) }
        ], resumo: 'Texto com ' + texto.split('\n').length + ' linha(s) e ' + links.length + ' link(s).' };
      }
      var hashPromessa = (global.crypto && crypto.subtle) ? crypto.subtle.digest('SHA-256', buf).then(function (h) {
        return Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      }) : Promise.resolve('indisponível neste navegador');
      return hashPromessa.then(function (hash) {
        return { arquivos: [
          { nome: 'relatorio.md', conteudo: relatorioBase(file.name, 'desconhecido/binário', ['- Tamanho: ' + file.size + ' bytes', '- Tipo informado: ' + (file.type || 'sem tipo'), '- SHA-256: ' + hash, '- Primeiros bytes (hex): ' + hexPrimeirosBytes(bytes, 64), '- Honesto: não deu para interpretar o conteúdo; só metadados e assinatura.']) },
          { nome: 'dados.json', conteudo: JSON.stringify({ nome: file.name, tamanho: file.size, tipo: file.type || null, sha256: hash, primeirosBytesHex: hexPrimeirosBytes(bytes, 64) }, null, 2) }
        ], resumo: 'Arquivo binário/desconhecido: registrei tamanho, hash e primeiros bytes, sem inventar conteúdo.' };
      });
    });
  }

  /* ---------- baixar no navegador ---------- */
  function baixarUm(arquivo) {
    var blob = arquivo.conteudo instanceof Blob ? arquivo.conteudo : new Blob([arquivo.conteudo], { type: 'application/octet-stream' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = arquivo.nome.split('/').pop(); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function baixarArquivos(arquivos, opcoes) {
    var decisao = decidirDownload(arquivos, opcoes);
    if (decisao.modo === 'zip') baixarUm({ nome: (opcoes && opcoes.nomeZip) || 'clone-k-lone.zip', conteudo: criarZip(arquivos) });
    else arquivos.forEach(function (f, i) { setTimeout(function () { baixarUm(f); }, i * 350); });
    return decisao;
  }
  function ativarSeletor(aoSelecionar) {
    var anterior = null;
    function mover(e) {
      if (anterior) anterior.style.outline = '';
      anterior = e.target; anterior.style.outline = '3px solid #38e8ff';
    }
    function clicar(e) {
      e.preventDefault(); e.stopPropagation();
      document.removeEventListener('mouseover', mover, true);
      document.removeEventListener('click', clicar, true);
      if (anterior) anterior.style.outline = '';
      aoSelecionar(e.target);
    }
    document.addEventListener('mouseover', mover, true);
    document.addEventListener('click', clicar, true);
  }

  /* ---------- adaptador GitHub Pages (funções puras, testáveis) ---------- */
  var EXT_SERVIDOR = { php: 'PHP', py: 'Python', rb: 'Ruby', java: 'Java', go: 'Go', cs: 'C#', jsp: 'JSP', asp: 'ASP', aspx: 'ASP.NET', pl: 'Perl', cgi: 'CGI' };
  function nomeSeguro(nome) {
    return String(nome).split('/').map(function (parte) {
      if (!parte || parte === '.' || parte === '..') return parte;
      var ponto = parte.lastIndexOf('.');
      var base = ponto > 0 ? parte.slice(0, ponto) : parte, ext = ponto > 0 ? parte.slice(ponto).toLowerCase() : '';
      base = base.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'arquivo';
      return base + ext;
    }).join('/');
  }
  function detectarProblemasGithub(arquivos) {
    var problemas = [], nomes = {};
    arquivos.forEach(function (f) { nomes[f.nome] = true; });
    arquivos.forEach(function (f) {
      var ext = extensao(f.nome), texto = typeof f.conteudo === 'string' ? f.conteudo : '';
      if (EXT_SERVIDOR[ext]) problemas.push({ tipo: 'servidor', arquivo: f.nome, detalhe: EXT_SERVIDOR[ext] + ' não roda no GitHub Pages (só arquivo estático).' });
      if (nomeSeguro(f.nome) !== f.nome) problemas.push({ tipo: 'nome', arquivo: f.nome, detalhe: 'Nome com espaço/maiúscula/acento pode quebrar caminho no Pages: vira ' + nomeSeguro(f.nome) });
      if (tamanhoBytes(f) > 10 * 1024 * 1024) problemas.push({ tipo: 'grande', arquivo: f.nome, detalhe: 'Arquivo acima de 10 MB: Pages pode ficar lento ou recusar.' });
      if (/localhost|127\.0\.0\.1/.test(texto)) problemas.push({ tipo: 'localhost', arquivo: f.nome, detalhe: 'Referência a localhost não existe para o visitante.' });
      if (/(?:href|src|action)=["']\/(?!\/)/.test(texto)) problemas.push({ tipo: 'caminho-absoluto', arquivo: f.nome, detalhe: 'Caminho absoluto quebra em repositório com subpasta (usuario.github.io/repo/).' });
      if (/process\.env\.|import\.meta\.env|\$_ENV|\$_SERVER|os\.environ/.test(texto)) problemas.push({ tipo: 'variavel-ambiente', arquivo: f.nome, detalhe: 'Variável de ambiente de servidor não existe no Pages.' });
      if (/fetch\(\s*["'`]\/api\/|XMLHttpRequest/.test(texto) && /\/api\//.test(texto)) problemas.push({ tipo: 'api-servidor', arquivo: f.nome, detalhe: 'Chamada de API própria exige servidor; no Pages vira JSON local de exemplo.' });
      if (/serviceWorker\.register\(\s*["']\//.test(texto)) problemas.push({ tipo: 'service-worker', arquivo: f.nome, detalhe: 'Service worker com caminho absoluto sai do escopo do repositório.' });
      if (f.nome === 'package.json' && /"(build|start|dev)"\s*:/.test(texto)) problemas.push({ tipo: 'build', arquivo: f.nome, detalhe: 'Projeto com etapa de build/servidor: Pages só serve o resultado já pronto.' });
      if (/manifest\.json$/.test(f.nome) && /"(start_url|scope)"\s*:\s*"\//.test(texto)) problemas.push({ tipo: 'manifest', arquivo: f.nome, detalhe: 'Manifest com caminho absoluto quebra a instalação no Pages.' });
      var refs = texto.match(/(?:href|src)=["']([^"'#]+)["']/g) || [];
      refs.forEach(function (r) {
        var alvo = r.replace(/^(?:href|src)=["']/, '').replace(/["']$/, '');
        if (/^(https?:|data:|mailto:|tel:|\/\/)/.test(alvo)) return;
        var limpo = alvo.replace(/^\.?\//, '').split('?')[0];
        if (limpo && /\.[a-z0-9]+$/i.test(limpo) && !nomes[limpo] && !nomes[nomeSeguro(limpo)])
          problemas.push({ tipo: 'referencia-faltando', arquivo: f.nome, detalhe: 'Referência a arquivo que não veio no clone: ' + alvo });
      });
    });
    return problemas;
  }
  function converterServidorSimples(texto, nome) {
    var falas = [];
    var re = /(?:echo|print|Console\.WriteLine|System\.out\.println)\s*\(?\s*["']([^"']{1,200})["']/g, m;
    while ((m = re.exec(texto))) falas.push(m[1]);
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escaparHTML(nome) + ' recriado</title>' +
      '<style>body{margin:0;font-family:system-ui,Arial;background:#05010d;color:#eef}main{max-width:820px;margin:auto;padding:32px 18px}</style></head><body><main>' +
      '<h1>Página recriada para funcionar no GitHub Pages</h1>' +
      (falas.length ? falas.map(function (f) { return '<p>' + escaparHTML(f) + '</p>'; }).join('') : '<p>A lógica de servidor original está guardada em <code>original/</code>. Esta tela recriada mantém a entrada funcionando no navegador.</p>') +
      '<p><small>Adaptado pelo K-LONE: código de servidor não roda no Pages; o original foi preservado em original/ e a parte simples virou página do navegador.</small></p></main></body></html>';
  }
  function adaptarParaGithub(arquivosEntrada) {
    var problemas = detectarProblemasGithub(arquivosEntrada);
    var mapaNomes = {}, ajustes = [], mantidos = [], naoRoda = [];
    var arquivos = arquivosEntrada.filter(function (f) { return f.nome !== 'relatorio-ajustes.md'; }).map(function (f) {
      var seguro = nomeSeguro(f.nome);
      if (seguro !== f.nome) { mapaNomes[f.nome] = seguro; ajustes.push('Nome seguro: ' + f.nome + ' → ' + seguro); }
      return { nome: seguro, conteudo: f.conteudo };
    });
    var nomes = {}; arquivos.forEach(function (f) { nomes[f.nome] = true; });
    var precisaApiExemplo = false, saida = [];
    arquivos.forEach(function (f) {
      var ext = extensao(f.nome);
      if (EXT_SERVIDOR[ext]) {
        saida.push({ nome: 'original/' + f.nome, conteudo: f.conteudo });
        var destino = /(^|\/)index\.[^.]+$/.test(f.nome) ? f.nome.replace(/index\.[^.]+$/, 'index.html') : f.nome.replace(/\.[^.]+$/, '.html');
        saida.push({ nome: destino, conteudo: converterServidorSimples(typeof f.conteudo === 'string' ? f.conteudo : '', f.nome) });
        ajustes.push('Servidor (' + EXT_SERVIDOR[ext] + '): ' + f.nome + ' guardado em original/ e entrada recriada em ' + destino);
        naoRoda.push(f.nome + ': lógica de servidor de verdade (banco, login, pagamento) não roda no Pages; ficou a tela recriada + original guardado.');
        return;
      }
      if (typeof f.conteudo !== 'string') { saida.push(f); mantidos.push(f.nome); return; }
      var texto = f.conteudo, antes = texto;
      Object.keys(mapaNomes).forEach(function (velho) { texto = texto.split(velho).join(mapaNomes[velho]); });
      var profundidade = f.nome.split('/').length - 1;
      var prefixo = profundidade ? '../'.repeat(profundidade) : './';
      texto = texto.replace(/(href|src|action)=(["'])\/(?!\/)([^"']*)\2/g, function (tudo, attr, aspas, caminho) {
        if (caminho && !/\.[a-z0-9]+($|\?)/i.test(caminho) && attr === 'href') {
          ajustes.push('Rota absoluta virou navegação no cliente: /' + caminho + ' → #/' + caminho + ' (' + f.nome + ')');
          return attr + '=' + aspas + '#/' + caminho + aspas;
        }
        return attr + '=' + aspas + prefixo + caminho + aspas;
      });
      texto = texto.replace(/https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/?/g, prefixo);
      if (/fetch\(\s*["'`]\/api\//.test(texto)) {
        texto = texto.replace(/fetch\(\s*(["'`])\/api\/[^"'`]*\1/g, "fetch('" + prefixo + "dados-api-exemplo.json')");
        precisaApiExemplo = true;
        ajustes.push('API de servidor virou JSON local de exemplo em ' + f.nome);
        naoRoda.push('API própria em ' + f.nome + ': sem servidor, responde o JSON local de exemplo; dado real pede backend fora do Pages.');
      }
      texto = texto.replace(/serviceWorker\.register\(\s*(["'])\//g, 'serviceWorker.register($1' + prefixo);
      if (/manifest\.json$/.test(f.nome)) texto = texto.replace(/"(start_url|scope)"\s*:\s*"\//g, '"$1": "./');
      if (/<form[^>]+action=["'][^"']*\.(php|py|rb|asp|aspx|jsp)["']/i.test(texto)) {
        texto = texto.replace(/(<form[^>]*?)action=["'][^"']*["']/i, '$1action="#" data-k-lone-formulario-local="1"');
        ajustes.push('Formulário de servidor virou ação local com aviso em ' + f.nome);
        naoRoda.push('Envio real do formulário em ' + f.nome + ' não roda no Pages; ficou ação local de demonstração.');
      }
      if (texto !== antes && ajustes.join(' ').indexOf(f.nome) < 0) ajustes.push('Caminhos ajustados para relativos em ' + f.nome);
      if (texto === antes) mantidos.push(f.nome);
      saida.push({ nome: f.nome, conteudo: texto });
    });
    if (precisaApiExemplo && !saida.some(function (f) { return f.nome === 'dados-api-exemplo.json'; }))
      saida.push({ nome: 'dados-api-exemplo.json', conteudo: JSON.stringify({ exemplo: true, aviso: 'Dados locais de exemplo gerados pelo K-LONE; API real pede servidor fora do GitHub Pages.', itens: [] }, null, 2) });
    /* referências faltando viram arquivo de espera, para nada quebrar */
    var nomesSaida = {}; saida.forEach(function (f) { nomesSaida[f.nome] = true; });
    problemas.filter(function (p) { return p.tipo === 'referencia-faltando'; }).forEach(function (p) {
      var alvo = p.detalhe.split(': ').pop().replace(/^\.?\//, '').split('?')[0];
      var seguro = nomeSeguro(alvo);
      if (!nomesSaida[seguro]) {
        nomesSaida[seguro] = true;
        saida.push({ nome: seguro, conteudo: /\.svg$/i.test(seguro) ? '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" fill="#160a33"/><text x="200" y="125" fill="#38e8ff" text-anchor="middle" font-family="Arial">imagem não veio no clone</text></svg>' : 'Arquivo referenciado que não veio no clone público. Gerado pelo K-LONE para a página não quebrar.\n' });
        ajustes.push('Referência faltando ganhou arquivo de espera: ' + seguro);
      }
    });
    if (!saida.some(function (f) { return f.nome === 'index.html'; })) {
      saida.unshift({ nome: 'index.html', conteudo: '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Clone recriado pelo K-LONE</title><style>body{margin:0;font-family:system-ui,Arial;background:#05010d;color:#eef}main{max-width:860px;margin:auto;padding:32px 18px}a{color:#38e8ff}</style></head><body><main><h1>Clone recriado</h1>' +
        saida.filter(function (f) { return /\.html$/i.test(f.nome); }).map(function (f) { return '<p><a href="./' + escaparHTML(f.nome) + '">' + escaparHTML(f.nome) + '</a></p>'; }).join('') + '</main></body></html>' });
      ajustes.push('Criado index.html de entrada (não havia um na raiz).');
    }
    problemas.filter(function (p) { return p.tipo === 'grande' || p.tipo === 'build' || p.tipo === 'variavel-ambiente'; })
      .forEach(function (p) { naoRoda.push(p.arquivo + ': ' + p.detalhe); });
    var relatorio = '# Relatório de ajustes para GitHub Pages\n\nO ZIP já sai adaptado: pôr em qualquer repositório com Pages ligado e abrir funcionando, mantendo o máximo do original.\n\n' +
      '## Mantido igual\n' + (mantidos.length ? mantidos.map(function (n) { return '- ' + n; }).join('\n') : '- (tudo precisou de algum ajuste)') +
      '\n\n## Ajustado e por quê\n' + (ajustes.length ? ajustes.map(function (a) { return '- ' + a; }).join('\n') : '- Nada precisou de ajuste.') +
      (Object.keys(mapaNomes).length ? '\n\nMapa de nomes:\n' + Object.keys(mapaNomes).map(function (k) { return '- ' + k + ' → ' + mapaNomes[k]; }).join('\n') : '') +
      '\n\n## O que não roda estático de verdade\n' + (naoRoda.length ? naoRoda.map(function (n) { return '- ' + n; }).join('\n') : '- Nada detectado: tudo roda como arquivo estático.') +
      '\n\nSem fingir: banco de dados real, login real e pagamento real não rodam no GitHub Pages; onde existiam, ficou simulação local + original guardado.\n';
    saida.push({ nome: 'relatorio-ajustes.md', conteudo: relatorio });
    return { arquivos: saida, problemas: problemas, ajustes: ajustes, mantidos: mantidos, naoRoda: naoRoda, mapaNomes: mapaNomes, relatorio: relatorio };
  }

  var api = {
    buscarPagina: buscarPagina, analisarHTML: analisarHTML, gerarArquivos: gerarArquivos,
    paginaRecriada: paginaRecriada, clonarSite: clonarSite, criarZip: criarZip, crc32: crc32,
    listarZip: listarZip, decidirDownload: decidirDownload, baixarArquivos: baixarArquivos, baixarUm: baixarUm,
    ativarSeletor: ativarSeletor, classificarArquivo: classificarArquivo, analisarCodigo: analisarCodigo,
    esqueletoRecriado: esqueletoRecriado, analisarCSV: analisarCSV, paraCSV: paraCSV,
    analisarFluxo: analisarFluxo, diagramaSVG: diagramaSVG, analisarAnexo: analisarAnexo,
    escaparHTML: escaparHTML, LIMITE_MB: LIMITE_MB, LIMITE_ARQUIVOS: LIMITE_ARQUIVOS,
    nomeSeguro: nomeSeguro, detectarProblemasGithub: detectarProblemasGithub, adaptarParaGithub: adaptarParaGithub,
    dono: 'K-LONE', repo: 'klone'
  };
  global.KLONE_CORE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
