// K-LONE — ouvir/microfone: grava em pedaços e mede silêncio (parte do Chat Ao Vivo, sem API)
window.KORVIL_CHAT_PARTS=window.KORVIL_CHAT_PARTS||{};
window.KORVIL_CHAT_PARTS['K-LONE']={nome:'K-LONE',funcao:'ouvir/microfone: grava em pedaços e mede silêncio',
async ouvir(onSilencio){this.stream=await navigator.mediaDevices.getUserMedia({audio:true});this.pedacos=[];this.rec=new MediaRecorder(this.stream);this.rec.ondataavailable=e=>{if(e.data.size)this.pedacos.push(e.data)};this.rec.start(400);
 const ctx=new AudioContext(),an=ctx.createAnalyser();ctx.createMediaStreamSource(this.stream).connect(an);const d=new Uint8Array(an.frequencyBinCount);let quieto=Date.now(),falou=false;
 this.timer=setInterval(()=>{an.getByteTimeDomainData(d);let v=0;d.forEach(x=>v=Math.max(v,Math.abs(x-128)));if(v>12){falou=true;quieto=Date.now()}else if(falou&&Date.now()-quieto>1800){this.parar();onSilencio&&onSilencio()}},120);return this.stream},
parar(){clearInterval(this.timer);try{this.rec&&this.rec.state!=='inactive'&&this.rec.stop()}catch(e){}this.stream&&this.stream.getTracks().forEach(t=>t.stop())},
audio(){return this.pedacos&&this.pedacos.length?new Blob(this.pedacos,{type:this.pedacos[0].type}):null}
};
