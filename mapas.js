// Mapas: pessoais neste navegador, comunitários no banco (se config.js tiver a URL).
tab='m';
const fsave=()=>{try{localStorage.setItem('salcinzas_ui',JSON.stringify(F))}catch{}};
const baixa=(t,n,ty)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:ty}));a.download=n;a.click();URL.revokeObjectURL(a.href)};
function render(){$('#m').innerHTML=Mp.vista();const v=$('#m .bkh');if(v)v.remove();Mp.depois()}
render();
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t)return;
 if(t.closest('#im'))$('#im').hidePopover();
 await Mp.act(t.dataset.a,t.dataset.v,t,e)});
$('#fi').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let o;try{o=JSON.parse(await f.text())}catch{}
 o?.type==='excalidraw'&&Array.isArray(o.elements)?Mp.importa(o,f.name):ok('Arquivo inválido: use um .excalidraw')};
addEventListener('pagehide',e=>Mp.grava(e));document.addEventListener('visibilitychange',()=>document.hidden&&Mp.grava());
