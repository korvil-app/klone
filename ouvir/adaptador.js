// Adaptador original KORVIL — klone/ouvir (v2 frente1, offline principal)
// Base opcional online: Whisper (MIT) via Transformers.js (Apache-2.0). Biblioteca nao copiada.
const CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
export function status(){ return {ia:'klone',funcao:'ouvir',offlinePrincipal:true,
  exigeDownload:'CDN + pesos Whisper (dezenas de MB no pequeno quantizado; maiores centenas de MB/GBs) na 1a vez + microfone. Depois cache.',
  semDownload:'analisarAudio (VAD) executa; transcricao nao finge funcionar.'}; }
export async function carregar(){ try{ const m=await import(CDN); return {ok:true,fonte:'cdn',modulo:m}; }
  catch(e){ return {ok:false,motivo:String(e),fallback:'analisarAudio'}; } }
export async function transcreverComModelo(modulo,audio,modelo){ if(!modulo?.pipeline)
    return {ok:false,motivo:'carregue a biblioteca e escolha/baixe um modelo Whisper primeiro'};
  const pipe=await modulo.pipeline('automatic-speech-recognition',modelo);
  return {ok:true,resultado:await pipe(audio)}; }
export function analisarAudio(amostras,taxaAmostragem=16000,limiar=0.05){ const n=amostras.length;
  if(!n) return {ok:false,motivo:'audio vazio'};
  let soma=0,pico=0; for(const v of amostras){ soma+=v*v; pico=Math.max(pico,Math.abs(v)); }
  const rms=Math.sqrt(soma/n), janela=Math.max(1,Math.round(taxaAmostragem*0.02)), segmentos=[];
  let inicio=null; for(let i=0;i<n;i+=janela){ let s=0; const fim=Math.min(n,i+janela);
    for(let j=i;j<fim;j++) s+=amostras[j]*amostras[j];
    const voz=Math.sqrt(s/(fim-i))>limiar;
    if(voz&&inicio===null) inicio=i/taxaAmostragem;
    if(!voz&&inicio!==null){ segmentos.push({inicio:+inicio.toFixed(2),fim:+(i/taxaAmostragem).toFixed(2)}); inicio=null; } }
  if(inicio!==null) segmentos.push({inicio:+inicio.toFixed(2),fim:+(n/taxaAmostragem).toFixed(2)});
  return {ok:true,duracaoSegundos:+(n/taxaAmostragem).toFixed(2),rms:+rms.toFixed(4),
    pico:+pico.toFixed(3),silencio:rms<=limiar,segmentosDeVoz:segmentos}; }
export function reconhecimentoNativo(){ const R=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  return R?{ok:true,aviso:'pode usar servico online do navegador; nao e garantia offline',construtor:R}
          :{ok:false,motivo:'reconhecimento nativo indisponivel neste ambiente'}; }
export function testeOffline(){ const taxa=16000, a=new Float32Array(taxa);
  for(let i=taxa/4;i<taxa/2;i++) a[i]=0.5*Math.sin(2*Math.PI*440*i/taxa);
  const r=analisarAudio(a,taxa); const ok=r.ok && !r.silencio && r.segmentosDeVoz.length===1
    && Math.abs(r.segmentosDeVoz[0].inicio-0.25)<0.03;
  return {ok,detalhe:r}; }
