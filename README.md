# K-LONE — Clonador KORVIL (com K-MOTOR próprio + K-PRINT)

**Abrir:** https://korvil-app.github.io/klone/ — o `index.html` da raiz é a página inicial.

Estilo Browse AI em função, personalizado KORVIL (sem código/marca de terceiros):
Início, Novo robô/clone, Treinar clicando, Tabela de dados, Robôs prontos,
Meus robôs, Tarefas em tempo real, Monitoramento, Meus clones,
Capturas K-PRINT, Integrações/API/Webhook, Extensão e Config/K-MOTOR.
Cada tela também tem pasta própria (`robos/`, `tarefas/`, `dados/`…) abrindo a tela certa.

## K-MOTOR — motor próprio
O cérebro de navegar, clicar, capturar e reconstruir é código nosso, na pasta
[`motor/`](motor/README.md), sem API do Browse e sem leitor de terceiros como
caminho principal:

- **Completo (PC):** dirige o Chrome/Chromium já instalado via CDP com cliente
  nosso (`motor/cdp.mjs`) — clica botões/menus/abas/modais seguros, descobre
  telas ocultas, captura cada estado com o **K-PRINT** (print antes/depois,
  vídeo opcional), grava rede/APIs e reconstrói o clone em ZIP navegável.
- **Leve (PC, sem navegador):** Node puro (`motor/motor-leve.mjs`) ou Python
  (`motor/motor.py`) — fetch + extrator nosso, pra site público/estático.
- **Só a página (reserva):** sem o motor ligado, a tela extrai o conteúdo
  público e recria o clone, mas não clica dentro de site alheio (CORS/login).

Motor próprio não é criar um navegador do zero: o Chromium renderiza (igual a
qualquer clonador); navegar/clicar/capturar/reconstruir é nosso. Sem Playwright
como dependência — o motor não tem dependência nenhuma, só Node 22+.

## K-PRINT
Ferramenta da **K-O.R + K-EDITOR**, casa em
[korvil-app/kor → kprint/](https://korvil-app.github.io/kor/kprint/).
O K-LONE chama o K-PRINT pra print/vídeo/OCR/cor das telas do clone; não é dono dele.

## Donos (sem duplicar)
K-LONE clona · K-O.R captura visual · K-EDITOR imagem/vídeo · K-B.D lógica/código · Forja constrói.

## Linguagens
Node (servidor/CDP), Python (motor leve/OCR/dados), HTML/CSS/JS (telas),
TypeScript (cliente da API), SQL/SQLite (histórico), Bash/PowerShell (iniciar),
Kotlin (Android) e clientes da API em Go, Rust, Java, C#, PHP, Ruby, Swift,
C, C++ e K-O.D em [`motor/linguagens/`](motor/linguagens/README.md).

## Limite honesto
Clona visual, telas, cliques, código da frente e dados vistos. Servidor, banco
de dados e código fechado do site não vêm pelo navegador — a lógica é recriada
pelo comportamento. Login, captcha e DRM podem bloquear. Use em site seu ou
público. Login/cookies ficam só no PC do dono (`motor/.local/`), nunca no repo.

## Versões antigas (nada apagado)
[`app/`](app/) · [`clonador-browse-v3/`](clonador-browse-v3/) · [`automacao/`](automacao/)
continuam alcançáveis.
