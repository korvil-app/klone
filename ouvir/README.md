# ouvir — klone (v2 frente1, offline principal)

Base de codigo aberto: whisper.cpp (MIT) / Whisper (OpenAI, MIT) via Transformers.js (Apache-2.0). Credito/licenca em `CREDITOS-E-LICENCAS.md`; biblioteca nao copiada.

## Executa offline agora (sem internet, sem API)
analise de audio local: volume, pico, silencio e segmentos de voz (VAD) — sem modelo, sem API.

## O que exige download/internet/modelo
Transcricao: download da biblioteca (CDN) + pesos do modelo Whisper escolhido na 1a vez (internet; modelo pequeno quantizado = dezenas de MB, maiores = centenas de MB/GBs) + permissao de microfone. Depois cache. Sem download NAO transcreve — so analisa o audio. Reconhecimento nativo do navegador pode usar servico online do navegador: nao e garantia offline.

## Testar de verdade
- Terminal nesta pasta: `node teste-offline.mjs` (sai 0 = passou).
- Navegador: servir a pasta (`python3 -m http.server`) e abrir `index.html`; botao offline nao usa internet. Modulo JS nao abre direito por `file://` em todo navegador.

API externa, se um dia entrar, so agrega por cima — o principal e este offline. Nenhuma chave/segredo neste pacote.
