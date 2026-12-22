// K-MOTOR — cliente TypeScript tipado da API do motor próprio do K-LONE
export type ModoMotor = "auto" | "completo" | "leve";
export interface PedidoClone {
  url: string; nome?: string; modo?: ModoMotor;
  maxPaginas?: number; maxCliques?: number; video?: boolean;
  treino?: { campo: string; tipo: string; texto: string }[];
}
export interface EventoMotor {
  tipo: "log" | "progresso" | "fim" | "erro";
  msg?: string; valor?: number; pasta?: string; modo?: string;
  paginas?: string[]; dados?: { colunas: string[]; linhas: string[][] };
}
export interface SaudeMotor {
  ok: boolean; motor: string; versao: string; chrome: boolean;
  modos: ModoMotor[]; fila: number; rodando: number;
}
export class KMotor {
  constructor(private base = "http://localhost:4317") {}
  async saude(): Promise<SaudeMotor> {
    return (await fetch(`${this.base}/saude`)).json();
  }
  async clonar(pedido: PedidoClone, aoEvento: (e: EventoMotor) => void): Promise<EventoMotor> {
    const r = await fetch(`${this.base}/clonar`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido),
    });
    const { job } = await r.json();
    return new Promise((resolve, reject) => {
      const es = new EventSource(`${this.base}/eventos?job=${job}`);
      es.onmessage = (ev) => {
        const dados = JSON.parse(ev.data) as EventoMotor;
        aoEvento(dados);
        if (dados.tipo === "fim") { es.close(); resolve(dados); }
        if (dados.tipo === "erro") { es.close(); reject(new Error(dados.msg)); }
      };
      es.onerror = () => { es.close(); reject(new Error("K-MOTOR desligado")); };
    });
  }
  urlZip(job: string): string { return `${this.base}/resultado?job=${job}`; }
}
