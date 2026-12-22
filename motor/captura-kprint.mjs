// K-MOTOR + K-PRINT — captura das telas/estados do clone.
// K-PRINT é ferramenta da K-O.R + K-EDITOR (casa: kor/kprint); aqui o K-LONE
// chama a captura dentro da navegação: print antes/depois de cada clique e
// vídeo (sequência de quadros do screencast do Chrome) quando pedido.
import { hash } from "./arquivos.mjs";

export async function capturarTela(cdp, arquivos, nome) {
  try {
    const r = await cdp.enviar("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    const buf = Buffer.from(r.data, "base64");
    const caminho = `capturas-kprint/${nome}-${hash(buf)}.png`;
    arquivos.set(caminho, buf);
    return caminho;
  } catch { return null; }
}

export class GravadorVideoKprint {
  constructor(cdp, arquivos) { this.cdp = cdp; this.arquivos = arquivos; this.quadros = 0; this.ligado = false; }
  async iniciar() {
    this.ligado = true;
    this.cdp.aoEvento("Page.screencastFrame", async (p) => {
      if (!this.ligado) return;
      this.quadros++;
      const buf = Buffer.from(p.data, "base64");
      this.arquivos.set(`capturas-kprint/video/quadro-${String(this.quadros).padStart(5, "0")}.jpg`, buf);
      try { await this.cdp.enviar("Page.screencastFrameAck", { sessionId: p.sessionId }); } catch {}
    });
    await this.cdp.enviar("Page.startScreencast", { format: "jpeg", quality: 70, everyNthFrame: 3 });
  }
  async parar() {
    this.ligado = false;
    try { await this.cdp.enviar("Page.stopScreencast"); } catch {}
    return this.quadros;
  }
}
