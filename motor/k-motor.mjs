// K-MOTOR — Motor Clone K: cérebro próprio do K-LONE (fila + modos).
// Completo: dirige o Chrome do PC via CDP nosso (cliques/telas ocultas/K-PRINT).
// Leve: Node puro, sem navegador. Automático: completo se houver Chrome, senão leve.
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { explorarLeve } from "./motor-leve.mjs";
import { explorarComChrome } from "./explorador.mjs";
import { montarClone, gravarClone, zipDoClone } from "./reconstrutor.mjs";
import { acharChrome } from "./cdp.mjs";
import { validarUrl } from "./seguranca.mjs";
import { registrar } from "./banco.mjs";

const PASTA_CLONES = join(dirname(fileURLToPath(import.meta.url)), "clones");
export const jobs = new Map();
let filaRodando = false;
const fila = [];

export function estadoMotor() {
  return {
    motor: "K-MOTOR próprio (KORVIL)", versao: "1.0.0",
    chrome: !!acharChrome(), chromeCaminho: acharChrome() || "",
    modos: ["auto", "completo", "leve"], fila: fila.length,
    rodando: [...jobs.values()].filter((j) => j.status === "rodando").length,
  };
}

export function criarJob(opcoes) {
  validarUrl(opcoes.url);
  const job = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    opcoes, status: "na-fila", eventos: [], ouvintes: new Set(),
    criadoEm: new Date().toISOString(), zip: null, resultado: null,
  };
  jobs.set(job.id, job);
  fila.push(job);
  registrar("robos", { nome: opcoes.nome || opcoes.url, url: opcoes.url, modo: opcoes.modo || "auto", criado_em: job.criadoEm });
  processarFila();
  return job;
}

function emitir(job, evento) {
  job.eventos.push(evento);
  for (const fn of job.ouvintes) { try { fn(evento); } catch {} }
}

async function processarFila() {
  if (filaRodando) return;
  filaRodando = true;
  while (fila.length) {
    const job = fila.shift();
    job.status = "rodando";
    const log = (msg, progresso) => {
      if (msg) emitir(job, { tipo: "log", msg });
      if (typeof progresso === "number") emitir(job, { tipo: "progresso", valor: progresso });
    };
    try {
      let modo = job.opcoes.modo || "auto";
      if (modo === "auto") modo = acharChrome() ? "completo" : "leve";
      log(`K-MOTOR modo ${modo}${modo === "completo" ? " (Chrome do PC, cliques reais)" : " (sem navegador)"}: ${job.opcoes.url}`);
      const resultado = modo === "completo"
        ? await explorarComChrome(job.opcoes, log)
        : await explorarLeve(job.opcoes, log);
      const nome = job.opcoes.nome || new URL(job.opcoes.url).hostname;
      const montado = montarClone({ nome, url: job.opcoes.url, resultado });
      const pasta = gravarClone(PASTA_CLONES, montado);
      job.zip = zipDoClone(montado);
      job.status = "pronto";
      job.resultado = {
        pasta, modo, paginas: montado.lista.map((p) => p.url),
        dados: resultado.dados, bloqueados: resultado.bloqueados,
      };
      registrar("tarefas", { job: job.id, nome, url: job.opcoes.url, modo, status: "pronto", criado_em: job.criadoEm });
      registrar("clones", { nome, url: job.opcoes.url, pasta, criado_em: new Date().toISOString() });
      log(`Clone pronto em ${pasta} — ZIP com ${montado.arquivos.size} arquivos.`, 100);
      emitir(job, { tipo: "fim", ...job.resultado });
    } catch (e) {
      job.status = "erro";
      registrar("tarefas", { job: job.id, nome: job.opcoes.nome || "", url: job.opcoes.url, modo: job.opcoes.modo || "auto", status: "erro: " + e.message, criado_em: job.criadoEm });
      emitir(job, { tipo: "erro", msg: e.message });
    }
  }
  filaRodando = false;
}
