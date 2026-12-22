# K-LONE (Calone) — Navegação Fantasma

Função para o K-LONE reproduzir a clonagem do developers.meta.com do mesmo
jeito: a máquina navega sozinha clicando/seguindo menus, laterais e links do
mesmo domínio, do topo ao rodapé, sem a pessoa precisar clicar nas páginas.

## Arquivos
- `index.html` — tela com botão **Clonar developers.meta.com**, endereço,
  limite de páginas, iniciar/pausar/retomar/parar, registro ao vivo do que
  está abrindo, prévia do clone e botões visíveis **Baixar arquivo completo**,
  **Copiar código completo**, **Baixar ZIP completo**, inventário JSON/Markdown.
- `fantasma.js` — motor: fila de navegação same-origin com limite
  configurável (1–500), pausa/retomar/parar, sementes por área no preset do
  Meta (AI, AI Glasses/Wearables, VR, Horizon, Social technologies,
  Resources, Blog), captura de estrutura (título, descrição, topo, menu
  principal, lateral, títulos, seções, cards, botões, rodapé, links),
  inventário JSON/Markdown, HTML único navegável com busca e baixar/copiar,
  ZIP próprio (store + CRC32, sem biblioteca).

## Como lê as páginas
Fetch direto da página pública; se o navegador bloquear por CORS, tenta o
leitor público; se falhar, registra o erro sem inventar conteúdo. Não faz
login automático, não envia formulários, pula login/conta/checkout e arquivos.

## Limites honestos
Inventário com nomes, hierarquia, links e resumos curtos. Não copia textos
longos, código-fonte, logos nem imagens de terceiros por padrão. Página que
exige login ou bloqueia leitura fica marcada como erro/na fila.

## Browse AI
Ponte opcional configurável em `KLONE_FANTASMA.BROWSE_AI`, desligada por
padrão. Nenhuma chave fica neste código nem no repositório; credencial só em
segredo/cofre, pela ponte do konector, com autorização do KORVIL.

Comando KOD: `K- klone konector kai keditor kbd konversa forja K-`
