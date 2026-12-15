# K-LONE — Clonador v3 (estilo Browse, só clonagem)

Nada de voz/vídeo de conversa aqui: voz é da K-ONVERSA, vídeo é do K-O.R. O K-LONE só clona, extrai, recria personalizado sem plágio e distribui para a IA dona do nicho.

## Arquivos
- `index.html` — página dark neon com ícone flutuante do robô metade preto/metade branco abrindo o mini chat. Botões rápidos: Clonar página toda, Clonar parte selecionada (clique no elemento, com destaque), Clonar site inteiro, Anexar arquivo, Baixar, Copiar código. Arquivos gerados aparecem dentro da conversa com baixar/copiar por arquivo.
- `core.js` — motor real: buscar página pública (fetch; se CORS bloquear, leitor público r.jina.ai; se falhar, avisa sem inventar), analisar HTML (título, textos, títulos, links, imagens, vídeos, áudios, tabelas, listas, formulários, botões, menus, rodapé, metadados, dados estruturados, ocultos no DOM, preços, contatos), gerar `index.html` recriado, `dados.json`, `dados.csv`, `mapa-links.json`, `relatorio.md`. Site inteiro segue links internos do mesmo domínio até o limite (padrão 20), com fila e progresso no chat, pasta por página + índice.
- `modulos/` — exatamente 50 pastas numeradas, cada uma com 1 `index.js` de código real registrando `window.KLONE_MODULOS[nome] = {descricao, executar(ctx)}`.
- `interligacao.json` — as 16 IAs, donas, protocolo de eventos e evolução compartilhada: evolução de uma atualiza o registro de todas.

## Anexar qualquer arquivo
Botão de anexo (múltiplos), arrastar e soltar e colar. Ao anexar, age sozinho: classifica, extrai, clona/recria e mostra os arquivos na conversa.
- Imagem: dimensões, paleta/cores dominantes, brilho, recriação em SVG + relatório.
- Código/comando (js, ts, py, java, kt, swift, c, cpp, cs, go, rs, php, rb, sql, sh, html, css, json etc.): detecta linguagem e estrutura (funções, classes, imports, comandos), gera esqueleto recriado comentado + relatório. Nunca executa código anexado; análise estática.
- Áudio/música: duração, canais, taxa, forma de onda e picos via WebAudio, relatório + página de análise. Sem prometer transcrição/notas exatas sem modelo.
- Vídeo: duração, dimensões, quadro capturado em canvas, relatório.
- Texto/documento/CSV/JSON/HTML: estrutura, tabelas, links, `dados.json`/csv e página recriada. Fluxo/diagrama (texto, mermaid, JSON): nós/ligações, diagrama SVG recriado + JSON do fluxo.
- ZIP: lista o conteúdo e extrai no navegador quando possível (store/deflate via DecompressionStream), recriando a estrutura.
- Desconhecido/binário: metadados, tamanho, SHA-256, primeiros bytes em hex e relatório honesto.

## Adaptador GitHub (automático ao clonar)
Ao clonar site, arquivo ou ZIP, o K-LONE já ajusta sozinho para o clone recriado funcionar num repositório GitHub com Pages ligado, mantendo o máximo do original. Detecta: código de servidor (PHP, Python, Node server, Ruby etc.), includes de servidor, rotas/caminhos absolutos, localhost, variáveis de ambiente, etapa de build, caminho com espaço/maiúscula, arquivo grande, referência a arquivo que falta, service worker fora de escopo, manifest com caminho absoluto e API que exige servidor.
Ajusta automaticamente: caminhos relativos corretos, `index.html` na entrada, rotas virando navegação no cliente (hash), dados de API virando `dados-api-exemplo.json` local, formulário virando ação local com aviso, servidor simples convertido em página do navegador (e quando não dá, original guardado em `original/` + tela recriada funcionando + explicação), nomes de arquivo seguros com mapa de nomes e arquivo de espera para referência que falta.
Gera sempre `relatorio-ajustes.md`: o que foi mantido igual, o que foi ajustado e por quê, e o que não roda estático de verdade (banco real, login real, pagamento real) com a simulação local feita no lugar — sem fingir que backend real roda no Pages. O ZIP final já sai adaptado. Funções puras no `core.js`: `nomeSeguro`, `detectarProblemasGithub`, `adaptarParaGithub`; refletido também no módulo 50-recriar-personalizado.

## Regra de baixar
Até 5 arquivos e até 10 MB no total: baixa separados, um a um. Acima disso: ZIP com tudo. Site inteiro sempre baixa ZIP completo (escritor ZIP próprio, store + CRC32, sem biblioteca), pronto para pôr em qualquer repositório e funcionar.

## Limites honestos
Só conteúdo público acessível. “Oculto” é o que está no DOM/metadados da página pública. Não entra em login, paywall nem código fechado do servidor; não copia logo nem texto literal longo do original. Seleção de parte funciona clicando nos elementos da página onde o K-LONE está aberto.
