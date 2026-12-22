// K-MOTOR — cliente CDP nosso (Chrome DevTools Protocol), código do zero.
// Dirige o Chrome/Chromium JÁ INSTALADO no PC. Sem Playwright, sem dependência:
// só o WebSocket que já vem no Node 22+ e o protocolo oficial do Chrome.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PASTA = dirname(fileURLToPath(import.meta.url));

export function acharChrome() {
  const candidatos = process.env.KMOTOR_CHROME ? [process.env.KMOTOR_CHROME] : [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium",
  ];
  return candidatos.find((c) => existsSync(c)) || null;
}

export class Cdp {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pendentes = new Map(); this.ouvintes = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pendentes.has(msg.id)) {
        const { resolve, reject } = this.pendentes.get(msg.id);
        this.pendentes.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.ouvintes.get(msg.method) || []) { try { fn(msg.params || {}); } catch {} }
      }
    });
  }
  enviar(metodo, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pendentes.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method: metodo, params }));
      setTimeout(() => { if (this.pendentes.delete(id)) reject(new Error("CDP demorou: " + metodo)); }, 60000);
    });
  }
  aoEvento(metodo, fn) {
    if (!this.ouvintes.has(metodo)) this.ouvintes.set(metodo, []);
    this.ouvintes.get(metodo).push(fn);
  }
  async avaliar(expressao) {
    const r = await this.enviar("Runtime.evaluate", {
      expression: expressao, returnByValue: true, awaitPromise: true,
    });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || "erro na página");
    return r.result ? r.result.value : undefined;
  }
  fechar() { try { this.ws.close(); } catch {} }
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// Abre o Chrome do PC com porta de depuração e conecta nosso cliente CDP.
export async function abrirChrome({ visivel = false, porta = 0 } = {}) {
  const exe = acharChrome();
  if (!exe) throw new Error("Chrome/Chromium não encontrado neste PC (defina KMOTOR_CHROME com o caminho)");
  const perfil = join(PASTA, ".local", "perfil-chrome");
  mkdirSync(perfil, { recursive: true });
  const portaReal = porta || 9300 + Math.floor(Math.random() * 500);
  const args = [
    `--remote-debugging-port=${portaReal}`, `--user-data-dir=${perfil}`,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    ...(visivel ? [] : ["--headless=new", "--disable-gpu"]),
    "about:blank",
  ];
  const processo = spawn(exe, args, { stdio: "ignore" });
  let alvo = null;
  for (let i = 0; i < 60 && !alvo; i++) {
    await esperar(300);
    try {
      const lista = await (await fetch(`http://127.0.0.1:${portaReal}/json/list`)).json();
      alvo = lista.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
    } catch {}
  }
  if (!alvo) { processo.kill(); throw new Error("Chrome abriu mas o CDP não respondeu"); }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  const cdp = new Cdp(ws);
  await cdp.enviar("Page.enable");
  await cdp.enviar("Runtime.enable");
  await cdp.enviar("Network.enable");
  await cdp.enviar("Emulation.setDeviceMetricsOverride", {
    width: 1366, height: 900, deviceScaleFactor: 1, mobile: false,
  }).catch(() => {});
  return {
    cdp, processo,
    fechar() { cdp.fechar(); try { processo.kill(); } catch {} },
  };
}
