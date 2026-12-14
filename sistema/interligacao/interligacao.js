// Interligação: K-LONE só chama; cada IA guarda seus códigos
function chamarIA(nome){const h=JSON.parse(localStorage.getItem('k-lone-chamadas')||'[]');h.unshift({nome,quando:new Date().toLocaleString('pt-BR')});localStorage.setItem('k-lone-chamadas',JSON.stringify(h));return h;}
