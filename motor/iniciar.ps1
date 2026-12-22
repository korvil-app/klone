# K-MOTOR próprio — iniciar no Windows (precisa só do Node 22+)
Set-Location $PSScriptRoot
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node não encontrado. Instale em https://nodejs.org e rode de novo."
  Read-Host "Enter pra fechar"; exit 1
}
Write-Host "Node $(node --version) — ligando o K-MOTOR em http://localhost:4317"
Write-Host "Abra o K-LONE: https://korvil-app.github.io/klone/"
node servidor.mjs
