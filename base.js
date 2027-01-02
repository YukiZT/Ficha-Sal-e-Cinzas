const CHAVE='salcinzas';
const ler=()=>{try{return JSON.parse(localStorage.getItem(CHAVE))||[]}catch{return[]}};
const gravar=l=>{try{localStorage.setItem(CHAVE,JSON.stringify(l))}catch{ask('Não foi possível salvar. Exporte sua ficha.',null,'OK')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=s=>document.querySelector(s);
const mod=v=>v<=3?-3:v<=5?-2:v<=8?-1:v<=12?0:v<=15?1:v<=17?2:3;
const sinal=n=>(n<0?'':'+')+n;
const nivel=p=>CLASSES[p.classe].xp.filter(x=>p.xp>=x).length;
const tema=n=>document.documentElement.classList.toggle('noite',n);
try{tema(localStorage.getItem('noite')==='1')}catch{}
const bt=document.createElement('button');bt.textContent='☾';bt.setAttribute('aria-label','Alternar modo noite');
bt.onclick=()=>{const n=!document.documentElement.classList.contains('noite');tema(n);try{localStorage.setItem('noite',+n)}catch{}};
const onde_=location.pathname.split('/').pop()||'index.html';
const menu=document.createElement('div');menu.className='menu';
menu.innerHTML=[['index.html','Fichas'],['notas.html','Notas'],['mapas.html','Mapas'],['rolagens.html','Dados']].map(([h,t])=>`<a href="${h}" ${h===onde_?'aria-current="page"':''}>${t}</a>`).join('');
document.querySelector('header').append(menu,bt);
// Perguntas e confirmações no visual do site (no lugar de prompt, confirm e alert).
// v != null mostra um campo. Resolve com o texto digitado, com o número do botão, ou null se cancelar.
const AK=document.createElement('dialog');AK.id='ak';
AK.innerHTML='<form method="dialog"><label id="akm" for="aki"></label><input id="aki" autocomplete="off"><div id="akb"></div></form>';
document.body.append(AK);
function ask(m,v,...b){const i=AK.querySelector('#aki'),l=AK.querySelector('#akm');l.textContent=m;i.hidden=v==null;i.value=v??'';
 AK.querySelector('#akb').innerHTML=(b.length?b:['OK']).map((t,k,a)=>`<button value="${k+1}"${k===a.length-1?' class="forte"':''}>${esc(t)}</button>`).join('')+'<button value="0" formnovalidate>Cancelar</button>';
 i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();AK.close(String((b.length||1)))}};
 AK.returnValue='';AK.showModal();if(v!=null)i.select();
 return new Promise(r=>AK.addEventListener('close',()=>{const k=+AK.returnValue;r(!k?null:v!=null?i.value:k)},{once:true}))}
// Listas de seleção abrem dentro da própria página
function melhora(s){if(s.dataset.ok)return;s.dataset.ok=1;s.hidden=true;
 const w=document.createElement('div'),b=document.createElement('button'),l=document.createElement('div');w.className='sel-w';b.type='button';l.className='sel-lista';l.hidden=true;
 b.textContent=s.selectedOptions[0]?.text||'';b.setAttribute('aria-label',(s.getAttribute('aria-label')||'Escolher')+': '+b.textContent);
 b.onclick=e=>{e.preventDefault();e.stopPropagation();l.hidden=!l.hidden;l.replaceChildren(...[...s.options].map(o=>{const i=document.createElement('button');i.type='button';i.textContent=(o.selected?'✓ ':'')+o.text;i.disabled=o.disabled;
  i.onclick=ev=>{ev.preventDefault();ev.stopPropagation();s.value=o.value;b.textContent=o.text;l.hidden=true;s.dispatchEvent(new Event('change',{bubbles:true}))};return i}))};
 w.append(b,l);s.after(w)}
new MutationObserver(()=>document.querySelectorAll('select:not([data-ok]):not(.excalidraw select)').forEach(melhora)).observe(document.body,{childList:true,subtree:true});
