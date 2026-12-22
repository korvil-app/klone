# K-MOTOR — motor próprio do K-LONE

Código KORVIL do zero, **sem dependência nenhuma** (só Node 22+).
Sem API do Browse, sem Playwright obrigatório, sem leitor de terceiros.

## Ligar no PC (2 cliques)
1. Baixe esta pasta `motor/` (botão Code → Download ZIP no repo, ou clone).
2. Windows: clique duplo em **`iniciar.bat`**. Linux/Mac: **`./iniciar.sh`**
   (ou `iniciar.ps1` no PowerShell).
3. Abra https://korvil-app.github.io/klone/ e clone — a tela mostra o modo ativo.

Precisa do Node instalado (https://nodejs.org). O modo completo usa o
**Chrome/Edge/Chromium que já está no PC**; se não achar, o motor leve entra.

## Modos
| Modo | Como funciona | Limite |
|---|---|---|
| **Completo** | Nosso cliente CDP (`cdp.mjs`) dirige o Chrome do PC: abre, rola, clica botões/menus/abas/modais seguros, descobre telas ocultas, K-PRINT captura antes/depois de cada clique (+ vídeo opcional), grava rede/APIs | Precisa de Chrome instalado; login/captcha/DRM podem bloquear |
| **Leve** | Node puro (`motor-leve.mjs`) ou Python (`motor.py`): fetch + extrator nosso, BFS mesmo domínio + sitemap | Não roda o JS do site nem clica; site público/estático |
| **Automático** | Completo se houver Chrome, senão leve | — |

Nunca clica sozinho em comprar/pagar/excluir/enviar (`seguranca.mjs`).
Login/cookies: só em `motor/.local/` no seu PC, fora do repo e fora do ZIP.

## Pelo terminal
```bash
node cli.mjs https://exemplo.com auto 20     # Node
python3 motor.py https://exemplo.com 20      # Python (gera ZIP + CSV)
python3 motor.py --ocr captura.png           # K-PRINT OCR (precisa Tesseract)
```

## API local (porta 4317)
`GET /saude` · `POST /clonar {url,modo,maxPaginas,maxCliques,video}` ·
`GET /eventos?job=` (tempo real) · `GET /status?job=` ·
`GET /resultado?job=` (ZIP do clone) · `POST /captura` (extensão) ·
`GET /historico` (SQLite)

Clientes prontos em TypeScript (`cliente.ts`) e em Go, Rust, Java, C#, PHP,
Ruby, Swift, C, C++ e K-O.D (`linguagens/`). Android/Kotlin em `android/`.

## Arquivos
`servidor.mjs` API · `k-motor.mjs` fila/modos · `cdp.mjs` cliente CDP nosso ·
`explorador.mjs` cliques/telas ocultas · `motor-leve.mjs` sem navegador ·
`extrator.mjs` parser nosso · `captura-kprint.mjs` prints/vídeo K-PRINT ·
`rede.mjs` requests/APIs · `arquivos.mjs` hash/ZIP/links locais ·
`reconstrutor.mjs` monta o clone · `relatorio.mjs` pegou/faltou/bloqueado ·
`seguranca.mjs` · `banco.mjs`+`schema.sql` SQLite · `motor.py` Python ·
`cliente.ts` TypeScript · `iniciar.*` ligar no PC.

Clone gerado fica em `motor/clones/<nome>/` (index navegável + páginas +
assets + capturas-kprint + dados.json + mapa.json + relatório) e o ZIP baixa
pela tela do K-LONE.
