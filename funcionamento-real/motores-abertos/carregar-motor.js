// K-ONECTOR:motor:k-lone — carrega o motor aberto da dona sob demanda (pesos no aparelho)
export const MOTOR={"ia": "K-LONE", "key": "k-lone", "motor": "Playwright + Whisper", "licenca": "Apache-2.0 / MIT", "fonte": "microsoft/playwright + openai/whisper", "uso": "clonar sites/paginas + ouvir", "repo_dona": "klone", "regra": "arquivo do motor SO na dona; outras IAs so comando/link K-ONECTOR, sem duplicar arquivo inteiro", "pesos": "pesos grandes baixam uma vez no aparelho dele, nao pesam no repo"};
export async function carregarMotor(){return MOTOR}
