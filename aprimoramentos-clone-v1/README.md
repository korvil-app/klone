# KLONE — aprimoramentos clone v1

Nicho dono: clonagem. Cada coisa só no repo da IA dona; combinado por eventos `korvil:*`.
Pronúncia sem ponto nem traço. Código nosso, recriado: sem copiar código fechado, logo ou texto literal de terceiros.
Demo dark neon nova em `index.html`; lógica real em `modulo.js` (funciona no navegador e no Node).

## O que funciona
- Colar link (origem) ou anexar arquivo html/json/csv/txt; extrair nomes de funções/seções.
- `mapearFuncoes` pura e testável: função → IA dona por regras de nicho.
- Gerar mapa md/json; baixar até 5 arquivos separados, acima ZIP (store + CRC32 próprios).

## Limites honestos
- Link sozinho não é lido sem servidor/conta: pronto para conectar, sem fingir. Colar/anexar funciona agora.
- Mapa é triagem por regras; função sem nicho claro fica no klone para o dono decidir.
- Conta, chave ou servidor externo: pronto para conectar, avisando — sem fingir conexão.
- Sem voz e sem câmera neste pacote (voz só konversa; câmera só kor), salvo receber eventos de outra IA.

## Arquivos
- `index.html` demo · `modulo.js` lógica · `fontes.json` fontes oficiais conferidas · `interligacao.json` mapa das 16 IAs.
