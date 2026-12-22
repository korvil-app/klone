# K-LONE — clones

Automação de clones do Calone (K-LONE): um clonador-cópia só, que se replica
na quantidade necessária.

- Um site só: todas as réplicas atacam as páginas dele em paralelo.
- Vários sites: as réplicas se dividem entre os sites e as páginas de cada
  um, clonando tudo ao mesmo tempo.
- A quantidade de réplicas acompanha a fila: descobriu mais páginas, nasce
  cópia nova, até o teto de concorrência (padrão 4, seguro para o moto g15;
  máximo 12).
- Reaproveita o motor fantasma de `../navegacao-fantasma/fantasma.js` para
  ler páginas e extrair menus, laterais, títulos, cards e links.
- Pausar, retomar e parar; progresso ao vivo por réplica na página.
- Resultado juntado: HTML único navegável, inventário JSON e Markdown, ZIP
  completo, com baixar arquivo completo e copiar código completo visíveis.

Limites honestos: inventário com nomes, links e resumos curtos; não copia
textos longos, código, logos nem imagens de terceiros. Sem login automático,
sem enviar formulários, sem chave no código. Se o site bloquear leitura
direta (CORS), o motor fantasma tenta o leitor público e marca erro sem
inventar quando não abre.

Página: `index.html` nesta pasta. Comando KOD: `K- klone clones konector kai keditor kbd K-`
