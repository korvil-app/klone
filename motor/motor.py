#!/usr/bin/env python3
# K-MOTOR em Python — motor leve alternativo completo (só biblioteca padrão):
# fetch + extração nossa + reconstrução + ZIP + SQLite + dados CSV/JSON.
# K-PRINT/OCR: se o Tesseract estiver instalado, --ocr imagem.png extrai o texto.
# Uso: python3 motor.py https://exemplo.com [maxPaginas]
import csv, hashlib, io, json, os, re, sqlite3, subprocess, sys, zipfile
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

BASE = os.path.dirname(os.path.abspath(__file__))
CABECALHO = {"User-Agent": "K-MOTOR/KORVIL (Python)"}

class Extrator(HTMLParser):
    def __init__(self, url):
        super().__init__(convert_charrefs=True)
        self.url, self.titulo, self.links, self.imagens, self.textos = url, "", [], [], []
        self._tag, self._href = None, None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("title", "h1", "h2", "h3", "p", "a"):
            self._tag, self._href = tag, a.get("href")
        if tag == "img" and a.get("src"):
            self.imagens.append({"src": urljoin(self.url, a["src"]), "alt": a.get("alt", "")})
    def handle_data(self, texto):
        t = " ".join(texto.split())
        if not t or not self._tag:
            return
        if self._tag == "title":
            self.titulo = t
        elif self._tag == "a" and self._href:
            href = urljoin(self.url, self._href)
            if href.startswith("http"):
                self.links.append({"texto": t[:160], "href": href})
        elif len(t) > 25:
            self.textos.append(t)

def baixar(url):
    with urlopen(Request(url, headers=CABECALHO), timeout=30) as r:
        return r.read(), r.headers.get_content_type()

def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60] or "clone"

def clonar(url_inicial, max_paginas=12):
    host = urlparse(url_inicial).hostname
    fila, visitadas, paginas, bloqueados = [url_inicial], set(), [], []
    while fila and len(paginas) < max_paginas:
        url = fila.pop(0)
        if url in visitadas:
            continue
        visitadas.add(url)
        print(f"Lendo {len(paginas)+1}/{max_paginas}: {url}")
        try:
            bruto, tipo = baixar(url)
            html = bruto.decode("utf-8", "replace")
            ex = Extrator(url); ex.feed(html)
            paginas.append({"url": url, "titulo": ex.titulo or host, "html": html,
                            "links": ex.links, "imagens": ex.imagens, "textos": ex.textos[:150]})
            for l in ex.links:
                u = urlparse(l["href"])
                if u.hostname == host and l["href"] not in visitadas and l["href"] not in fila \
                        and not re.search(r"\.(png|jpe?g|gif|svg|pdf|zip|mp4)$", u.path, re.I):
                    fila.append(l["href"])
        except Exception as e:
            bloqueados.append({"url": url, "motivo": str(e)})
    if not paginas:
        raise SystemExit("nenhuma página pôde ser lida")
    nome = slug(host)
    destino = os.path.join(BASE, "clones", nome + "-python")
    os.makedirs(os.path.join(destino, "paginas"), exist_ok=True)
    os.makedirs(os.path.join(destino, "assets"), exist_ok=True)
    # assets (imagens) deduplicados por hash, links reescritos pra local
    mapa = {}
    for p in paginas:
        for im in p["imagens"][:60]:
            if im["src"] in mapa:
                continue
            try:
                dados, tipo = baixar(im["src"])
                if not dados or len(dados) > 8 * 1024 * 1024:
                    continue
                ext = (os.path.splitext(urlparse(im["src"]).path)[1] or ".bin").lstrip(".")[:5]
                caminho = f"assets/{hashlib.sha256(dados).hexdigest()[:16]}.{ext}"
                with open(os.path.join(destino, caminho), "wb") as f:
                    f.write(dados)
                mapa[im["src"]] = caminho
            except Exception:
                pass
    lista = []
    for i, p in enumerate(paginas, 1):
        html = p["html"]
        for origem, caminho in mapa.items():
            html = html.replace(origem, "../" + caminho)
        caminho_pagina = f"paginas/pagina-{i}.html"
        with open(os.path.join(destino, caminho_pagina), "w", encoding="utf-8") as f:
            f.write(html)
        lista.append({"caminho": caminho_pagina, "url": p["url"], "titulo": p["titulo"]})
    dados = {"colunas": ["Texto", "Link"],
             "linhas": [[l["texto"], l["href"]] for p in paginas for l in p["links"][:80]][:1000]}
    with open(os.path.join(destino, "dados.json"), "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=2)
    with open(os.path.join(destino, "dados.csv"), "w", newline="", encoding="utf-8-sig") as f:
        csv.writer(f, delimiter=";").writerows([dados["colunas"], *dados["linhas"]])
    with open(os.path.join(destino, "mapa.json"), "w", encoding="utf-8") as f:
        json.dump({"origem": url_inicial, "modo": "leve-python", "paginas": lista,
                   "bloqueados": bloqueados}, f, ensure_ascii=False, indent=2)
    cartoes = "".join(f'<a class="card" href="{p["caminho"]}"><b>{p["titulo"]}</b>'
                      f'<small>{p["url"]}</small></a>' for p in lista)
    with open(os.path.join(destino, "index.html"), "w", encoding="utf-8") as f:
        f.write(f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{host} — clone K-LONE</title>
<style>body{{font-family:system-ui;background:#0a0518;color:#f4f0ff;padding:20px}}
.card{{display:block;background:#180d2e;border:1px solid #3b2166;border-radius:16px;padding:14px;margin:10px 0;color:#fff;text-decoration:none}}
small{{color:#b9a8d9;display:block}}</style></head><body><h1>{host}</h1>
<p>Clone pelo K-MOTOR Python (K-LONE/KORVIL). <a href="dados.csv" style="color:#22d3ee">dados.csv</a></p>{cartoes}</body></html>""")
    zip_caminho = destino + ".zip"
    with zipfile.ZipFile(zip_caminho, "w", zipfile.ZIP_DEFLATED) as z:
        for raiz, _, arquivos in os.walk(destino):
            for a in arquivos:
                completo = os.path.join(raiz, a)
                z.write(completo, os.path.relpath(completo, os.path.dirname(destino)))
    # histórico no SQLite local
    os.makedirs(os.path.join(BASE, ".local"), exist_ok=True)
    con = sqlite3.connect(os.path.join(BASE, ".local", "k-motor.db"))
    con.executescript(open(os.path.join(BASE, "schema.sql"), encoding="utf-8").read())
    con.execute("INSERT INTO clones (nome,url,pasta,criado_em) VALUES (?,?,?,datetime('now'))",
                (nome, url_inicial, destino))
    con.commit(); con.close()
    print(f"Clone pronto: {destino}\nZIP: {zip_caminho} ({len(paginas)} páginas, {len(mapa)} imagens)")
    return destino

def ocr(caminho_imagem):
    """K-PRINT OCR: usa o Tesseract se estiver instalado no PC."""
    try:
        saida = subprocess.run(["tesseract", caminho_imagem, "stdout", "-l", "por+eng"],
                               capture_output=True, text=True, timeout=120)
        print(saida.stdout or "(sem texto reconhecido)")
    except FileNotFoundError:
        print("Tesseract não instalado — instale pra OCR no PC, ou use o K-PRINT no navegador.")

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--ocr":
        ocr(sys.argv[2])
    elif len(sys.argv) > 1:
        clonar(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 12)
    else:
        print("Uso: python3 motor.py https://exemplo.com [maxPaginas] | python3 motor.py --ocr imagem.png")
