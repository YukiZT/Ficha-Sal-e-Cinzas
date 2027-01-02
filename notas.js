// Caderno de anotações: um por navegador, o mesmo para todos os personagens.
tab='n';
const de=new URLSearchParams(location.search).get('de');
// Anotações antigas, guardadas dentro de cada ficha, viram páginas numa pasta com o nome do personagem
(()=>{const l=ler(),com=l.filter(p=>p.notas?.trim());if(!com.length)return;
 for(const p of com){let f=N.f.find(x=>x.n===p.nome);if(!f)N.f.push(f={i:uid(),n:p.nome,k:'pdj',p:[]});
  if(!f.p.some(x=>x.b===p.notas))f.p.push(nPag('Anotações da ficha',p.notas))}
 if(nsave()){com.forEach(p=>p.notas='');gravar(l)}})();
function render(){$('#m').innerHTML=notes();$('#m .bkh')?.remove();if(!FSZ)$$('.nta').forEach(grow)}
{const p=ler().find(x=>x.id===de);
 $('#topo').innerHTML=`<div class="linha">${p?`<a class="btn forte" href="ficha.html?id=${esc(p.id)}">Voltar à ficha de ${esc(p.nome)}</a>`:''}<button data-a="desfaz">Desfazer</button></div>`}
render();
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t)return;const{a,v}=t.dataset;
 if(t.closest('#io'))$('#io').close();
 if(t.closest('#im')&&a!=='nto')$('#im').hidePopover();
 if(a==='desfaz')return nundo();
 await nact(a,v,t,e)});
$('#fi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let o;try{o=nfix(JSON.parse(await f.text()))}catch{}o?nimp(o):ok('Arquivo inválido')};
const guarda=()=>{if(nd)nsave()};
addEventListener('pagehide',guarda);document.addEventListener('visibilitychange',()=>document.hidden&&guarda());
