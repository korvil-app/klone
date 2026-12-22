#!/usr/bin/env node
// K-MOTOR pelo terminal: node cli.mjs https://exemplo.com [auto|completo|leve] [maxPaginas]
import { criarJob } from "./k-motor.mjs";
const [url, modo = "auto", max = "12"] = process.argv.slice(2);
if (!url) { console.log("Uso: node cli.mjs https://exemplo.com [auto|completo|leve] [maxPaginas]"); process.exit(1); }
const job = criarJob({ url, modo, maxPaginas: +max, maxCliques: 25 });
job.ouvintes.add((ev) => {
  if (ev.tipo === "log") console.log(ev.msg);
  if (ev.tipo === "fim") { console.log("PRONTO:", ev.pasta); process.exit(0); }
  if (ev.tipo === "erro") { console.error("ERRO:", ev.msg); process.exit(1); }
});
