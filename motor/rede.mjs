// K-MOTOR — gravador de rede: requests/responses/APIs/assets vistos na navegação
import { baixarAsset } from "./arquivos.mjs";

export class GravadorRede {
  constructor() { this.registros = []; this.urlsAssets = new Set(); }
  registrar({ url, metodo = "GET", status = 0, tipo = "" }) {
    if (!/^https?:/.test(url)) return;
    this.registros.push({ url, metodo, status, tipo, quando: new Date().toISOString() });
    if (/\.(css|js|png|jpe?g|gif|svg|webp|woff2?|ttf|ico|mp4|webm)(\?|$)/i.test(url)) this.urlsAssets.add(url);
  }
  // Liga no CDP: Network.responseReceived
  ligarCdp(cdp) {
    cdp.aoEvento("Network.responseReceived", (p) => {
      const r = p.response || {};
      this.registrar({ url: r.url, status: r.status, tipo: r.mimeType || p.type || "" });
    });
  }
  async baixarAssets(arquivos, emitir = () => {}, limite = 250) {
    const mapa = new Map();
    let n = 0;
    for (const url of this.urlsAssets) {
      if (n++ >= limite) break;
      const caminho = await baixarAsset(url, arquivos);
      if (caminho) mapa.set(url, caminho);
    }
    emitir(`Rede: ${this.registros.length} respostas gravadas, ${mapa.size} arquivos baixados.`);
    return mapa;
  }
  resumo() {
    return {
      total: this.registros.length,
      apis: this.registros.filter((r) => /json|api/i.test(r.tipo + r.url)).slice(0, 200),
      registros: this.registros.slice(0, 1000),
    };
  }
}
