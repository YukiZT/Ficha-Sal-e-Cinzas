// Apoio às páginas Notas, Mapas e Dados. Os nomes são os que os módulos adaptados esperam
// (Ficha Caves & Hexes, de Thomas Elmer, AGPL-3.0).
const $$=s=>document.querySelectorAll(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const fmt=n=>n.toLocaleString('pt-BR');
const E='cubic-bezier(.23,1,.32,1)',RM=matchMedia('(prefers-reduced-motion: reduce)'),FSZ=CSS.supports('field-sizing','content');
const cleanId=v=>String(v??'').replace(/[^\w-]/g,'');
let F={},S=null,tab='',ib=null,okT;
try{F=JSON.parse(localStorage.getItem('salcinzas_ui'))||{}}catch{}
const dk=k=>`data-dk="${k}"${F['k:'+k]?' open':''}`;
const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
const vt=f=>{f();return Promise.resolve()},flip=()=>()=>{},gone=()=>Promise.resolve();
const lsRead=()=>ler().map(p=>({jo:p.jogador}));
function ok(m){const s=$('#st');if(!s)return;s.textContent=m;clearTimeout(okT);okT=setTimeout(()=>s.textContent='',2800)}
document.addEventListener('toggle',e=>{const k=e.target.dataset?.dk;if(!k)return;F['k:'+k]=e.target.open?1:0;try{localStorage.setItem('salcinzas_ui',JSON.stringify(F))}catch{}},true);
$('#im')?.addEventListener('toggle',e=>ib?.setAttribute('aria-expanded',e.newState==='open'));
