const CHAVE='salcinzas';
const ler=()=>{try{return JSON.parse(localStorage.getItem(CHAVE))||[]}catch{return[]}};
const gravar=l=>{try{localStorage.setItem(CHAVE,JSON.stringify(l))}catch{alert('Não foi possível salvar. Exporte sua ficha.')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=s=>document.querySelector(s);
const mod=v=>v<=3?-3:v<=5?-2:v<=8?-1:v<=12?0:v<=15?1:v<=17?2:3;
const sinal=n=>(n<0?'':'+')+n;
const nivel=p=>CLASSES[p.classe].xp.filter(x=>p.xp>=x).length;
const tema=n=>document.documentElement.classList.toggle('noite',n);
try{tema(localStorage.getItem('noite')==='1')}catch{}
const bt=document.createElement('button');bt.textContent='☾';bt.setAttribute('aria-label','Alternar modo noite');
bt.onclick=()=>{const n=!document.documentElement.classList.contains('noite');tema(n);try{localStorage.setItem('noite',+n)}catch{}};
document.querySelector('header').append(bt);
// Listas de seleção abrem dentro da própria página
function melhora(s){if(s.dataset.ok)return;s.dataset.ok=1;s.hidden=true;
 const w=document.createElement('div'),b=document.createElement('button'),l=document.createElement('div');w.className='sel-w';b.type='button';l.className='sel-lista';l.hidden=true;
 b.textContent=s.selectedOptions[0]?.text||'';b.setAttribute('aria-label',(s.getAttribute('aria-label')||'Escolher')+': '+b.textContent);
 b.onclick=e=>{e.preventDefault();e.stopPropagation();l.hidden=!l.hidden;l.replaceChildren(...[...s.options].map(o=>{const i=document.createElement('button');i.type='button';i.textContent=(o.selected?'✓ ':'')+o.text;i.disabled=o.disabled;
  i.onclick=ev=>{ev.preventDefault();ev.stopPropagation();s.value=o.value;b.textContent=o.text;l.hidden=true;s.dispatchEvent(new Event('change',{bubbles:true}))};return i}))};
 w.append(b,l);s.after(w)}
new MutationObserver(()=>document.querySelectorAll('select:not([data-ok])').forEach(melhora)).observe(document.body,{childList:true,subtree:true});
