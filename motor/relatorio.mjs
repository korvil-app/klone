// K-MOTOR — relatório honesto: o que pegou, o que faltou, o que foi bloqueado
export function relatorioJson({ nome, url, resultado }) {
  return {
    nome, origem: url, modo: resultado.modo, criadoEm: new Date().toISOString(),
    pegou: {
      paginas: resultado.paginas.filter((p) => !p.estado).length,
      telasOcultasPorClique: resultado.paginas.filter((p) => p.estado).length,
      capturasKprint: [...resultado.arquivos.keys()].filter((c) => c.startsWith("capturas-kprint/")).length,
      arquivosBaixados: resultado.mapaAssets ? resultado.mapaAssets.size : 0,
      respostasDeRede: resultado.rede ? resultado.rede.total : 0,
      linhasDeDados: resultado.dados ? resultado.dados.linhas.length : 0,
    },
    bloqueados: resultado.bloqueados || [],
    limiteHonesto: "Visual, telas, cliques, código da frente e dados vistos: sim. " +
      "Servidor, banco de dados e código fechado do site não vêm pelo navegador; " +
      "a lógica é recriada pelo comportamento. Login, captcha e DRM podem bloquear.",
  };
}
export function relatorioHtml({ nome, url, resultado }) {
  const r = relatorioJson({ nome, url, resultado });
  const linhas = Object.entries(r.pegou).map(([k, v]) => `<tr><td>${k}</td><td><b>${v}</b></td></tr>`).join("");
  const bloq = r.bloqueados.map((b) => `<li>${b.url} — ${b.motivo}</li>`).join("") || "<li>Nada bloqueado.</li>";
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Relatório K-LONE</title>
<style>body{font-family:system-ui;background:#0a0518;color:#f4f0ff;padding:20px}table{border-collapse:collapse}
td{border:1px solid #3b2166;padding:8px 14px}</style></head><body>
<h1>Relatório do clone: ${nome}</h1><p>Origem: ${url} · modo ${r.modo} · ${r.criadoEm}</p>
<table>${linhas}</table><h2>Bloqueado / faltou</h2><ul>${bloq}</ul>
<p>${r.limiteHonesto}</p></body></html>`;
}
