document.getElementById("cap").onclick = () => {
  document.getElementById("msg").textContent = "Capturando…";
  chrome.runtime.sendMessage({ tipo: "capturar" }, (r) => {
    document.getElementById("msg").textContent =
      r && r.ok ? "Pronto ✔ " + r.onde : "Erro: " + (r && r.erro || "sem resposta");
  });
};
