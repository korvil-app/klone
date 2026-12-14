// Voz comandada pela K-ONVERSA
function falarKLone(t){const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';speechSynthesis.speak(u);}
function ouvirKLone(aoComando){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;const r=new SR();r.lang='pt-BR';r.continuous=true;r.onresult=e=>{const t=e.results[e.results.length-1][0].transcript.toLowerCase();if(t.includes('klone')||t.includes('clone'))aoComando(t);};r.onend=()=>setTimeout(()=>{try{r.start()}catch(e){}},600);r.start();return r;}
