// K-LONE extensão — print K-PRINT da aba visível + envio ao K-MOTOR local
chrome.runtime.onMessage.addListener((msg, _sender, responder) => {
  if (msg.tipo !== "capturar") return;
  (async () => {
    const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
    const print = await chrome.tabs.captureVisibleTab(aba.windowId, { format: "png" });
    const [resultado] = await chrome.scripting.executeScript({
      target: { tabId: aba.id }, files: ["content.js"],
    });
    const dados = resultado.result;
    dados.printBase64 = print.split(",")[1];
    try {
      const r = await fetch("http://localhost:4317/captura", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });
      const j = await r.json();
      responder({ ok: true, onde: "K-MOTOR: " + j.pasta });
    } catch {
      // K-MOTOR desligado: baixa o pacote da captura
      const blob = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dados));
      await chrome.downloads.download({ url: blob, filename: "captura-klone.json" });
      responder({ ok: true, onde: "baixado captura-klone.json (K-MOTOR desligado)" });
    }
  })().catch(e => responder({ ok: false, erro: e.message }));
  return true;
});
