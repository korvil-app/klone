// K-MOTOR — servidor local (Node puro): a tela do K-LONE conversa com ele.
// GET /saude · POST /clonar · GET /eventos?job= (SSE tempo real)
// GET /status?job= · GET /resultado?job= (ZIP) · POST /captura (extensão)
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { criarJob, jobs, estadoMotor } from "./k-motor.mjs";
import { historico } from "./banco.mjs";

const PORTA = +(process.env.KMOTOR_PORTA || 4317);
const PASTA = dirname(fileURLToPath(import.meta.url));

function responder(res, codigo, corpo, tipo = "application/json") {
  res.writeHead(codigo, {
    "Content-Type": tipo, "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(tipo === "application/json" ? JSON.stringify(corpo) : corpo);
}
async function lerCorpo(req) {
  const partes = [];
  for await (const p of req) { partes.push(p); if (Buffer.concat(partes).length > 30e6) throw new Error("corpo grande demais"); }
  return JSON.parse(Buffer.concat(partes).toString("utf8") || "{}");
}

const servidor = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "OPTIONS") return responder(res, 204, "");
    if (url.pathname === "/saude") return responder(res, 200, { ok: true, ...estadoMotor() });
    if (url.pathname === "/historico") return responder(res, 200, { tarefas: historico() });
    if (url.pathname === "/clonar" && req.method === "POST") {
      const corpo = await lerCorpo(req);
      const job = criarJob(corpo);
      return responder(res, 202, { job: job.id, status: job.status });
    }
    if (url.pathname === "/eventos") {
      const job = jobs.get(url.searchParams.get("job"));
      if (!job) return responder(res, 404, { erro: "job não encontrado" });
      res.writeHead(200, {
        "Content-Type": "text/event-stream", "Cache-Control": "no-cache",
        Connection: "keep-alive", "Access-Control-Allow-Origin": "*",
      });
      const enviar = (ev) => {
        res.write(`data: ${JSON.stringify(ev)}\n\n`);
        if (ev.tipo === "fim" || ev.tipo === "erro") { job.ouvintes.delete(enviar); res.end(); }
      };
      for (const ev of job.eventos) enviar(ev);
      if (job.status === "pronto" || job.status === "erro") return res.end();
      job.ouvintes.add(enviar);
      req.on("close", () => job.ouvintes.delete(enviar));
      return;
    }
    if (url.pathname === "/status") {
      const job = jobs.get(url.searchParams.get("job"));
      if (!job) return responder(res, 404, { erro: "job não encontrado" });
      return responder(res, 200, { status: job.status, resultado: job.resultado });
    }
    if (url.pathname === "/resultado") {
      const job = jobs.get(url.searchParams.get("job"));
      if (!job || !job.zip) return responder(res, 404, { erro: "ZIP ainda não pronto" });
      res.writeHead(200, {
        "Content-Type": "application/zip", "Access-Control-Allow-Origin": "*",
        "Content-Disposition": `attachment; filename="clone-klone-${job.id}.zip"`,
      });
      return res.end(job.zip);
    }
    if (url.pathname === "/captura" && req.method === "POST") {
      // extensão do Chrome manda a aba logada: print K-PRINT + HTML + links
      const corpo = await lerCorpo(req);
      const pasta = join(PASTA, "clones", "captura-extensao-" + Date.now().toString(36));
      mkdirSync(pasta, { recursive: true });
      if (corpo.html) writeFileSync(join(pasta, "pagina.html"), corpo.html);
      if (corpo.printBase64) writeFileSync(join(pasta, "captura-kprint.png"), Buffer.from(corpo.printBase64, "base64"));
      writeFileSync(join(pasta, "dados.json"), JSON.stringify(
        { url: corpo.url, titulo: corpo.titulo, links: corpo.links || [], textos: corpo.textos || [] }, null, 2));
      return responder(res, 200, { ok: true, pasta });
    }
    return responder(res, 404, { erro: "rota não encontrada" });
  } catch (e) { return responder(res, 400, { erro: e.message }); }
});

servidor.listen(PORTA, "127.0.0.1", () => {
  const e = estadoMotor();
  console.log(`K-MOTOR próprio ligado em http://localhost:${PORTA}`);
  console.log(`Modo completo (Chrome do PC): ${e.chrome ? "SIM — " + e.chromeCaminho : "não achei Chrome; motor leve ativo"}`);
  console.log("Abra o K-LONE e clone. Ctrl+C desliga.");
});
