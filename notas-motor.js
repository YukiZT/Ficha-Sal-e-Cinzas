// Adaptado da Ficha Caves & Hexes, idealizada e desenvolvida por Thomas Elmer (AGPL-3.0).
// Alterações de Sal & Cinzas em 01/01/2027. Ver LICENSE e README.md.
const LIR=/^(\s*)([-*+]|\d+[.)])\s+(?:\[([ xX])\]\s+)?(.*)$/,TBR=/^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/,rec=s=>s.replace(/\t/g,'  ').length;
function mdi(s){const c=[];return s.replace(/`([^`]+)`/g,(_,x)=>'\0'+(c.push(x)-1)+'\0').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>').replace(/~~([^~]+)~~/g,'<s>$1</s>')
 .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(x,a,h)=>/^(https?:\/\/|mailto:|#|\/)/i.test(h)?`<a href="${h}" target=_blank rel=noopener>${a}</a>`:a)
 .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,'$1<a href="$2" target=_blank rel=noopener>$2</a>').replace(/\0(\d+)\0/g,(_,n)=>`<code>${c[n]}</code>`)}
/** L: linhas já escapadas. of: número da primeira linha no texto inteiro, usado pelas tarefas para saber que linha mudar. */
function mdb(L,of=0){const o=[];let k=0,m;
 const lis=d=>{const ol=/\d/.test(L[k].match(LIR)[2]),n=parseInt(L[k].match(LIR)[2]),I=[];
  for(;k<L.length;){const m=L[k].match(LIR);if(!m||rec(m[1])<d)break;if(rec(m[1])>d+1&&I.length){I[I.length-1]+=lis(rec(m[1]));continue}if(/\d/.test(m[2])!=ol)break;
   I.push(m[3]?`<li class=tk><input type=checkbox data-tk=${of+k}${m[3]==' '?'':' checked'} aria-label="Tarefa"><span>${mdi(m[4])}</span>`:'<li>'+mdi(m[4]));k++}
  return (ol?`<ol${n>1?' start='+n:''}>`:'<ul>')+I.map(x=>x+'</li>').join('')+(ol?'</ol>':'</ul>')};
 const cel=l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>mdi(c.trim()));
 while(k<L.length){const l=L[k];
  if(/^\s*```/.test(l)){const i=++k;while(k<L.length&&!/^\s*```/.test(L[k]))k++;o.push('<pre><code>'+L.slice(i,k++).join('\n')+'</code></pre>')}
  else if(m=l.match(/^(#{1,4})\s+(.*)/)){o.push(`<h${m[1].length}>${mdi(m[2])}</h${m[1].length}>`);k++}
  else if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){o.push('<hr>');k++}
  else if(LIR.test(l))o.push(lis(rec(l.match(LIR)[1])));
  else if(/^&#62;/.test(l)){const i=k;while(k<L.length&&/^&#62;/.test(L[k]))k++;o.push('<blockquote>'+mdb(L.slice(i,k).map(x=>x.replace(/^&#62;\s?/,'')),of+i)+'</blockquote>')}
  else if(l.includes('|')&&TBR.test(L[k+1]||'')&&L[k+1].includes('|')){const h=cel(l);k+=2;const R=[];while(k<L.length&&L[k].includes('|'))R.push(cel(L[k++]));
   o.push(`<div class=tw><table><tr>${h.map(c=>`<th>${c}</th>`).join('')}</tr>${R.map(r=>`<tr>${h.map((_,j)=>`<td>${r[j]??''}</td>`).join('')}</tr>`).join('')}</table></div>`)}
  else{if(l.trim())o.push('<p>'+mdi(l)+'</p>');k++}}
 return o.join('')}
const md=t=>mdb(esc(t).split('\n'));
const NK='salcinzas_notas',NI={
 pdm:'<circle cx=9 cy=8 r=3.2 /><path d="M3 19c.4-3.6 2.7-5.6 6-5.6s5.6 2 6 5.6M15.5 5.2a3 3 0 0 1 0 5.6M17.6 13.9c2 .7 3.2 2.4 3.4 5.1"/>',
 loc:'<path d="M12 21c4.4-4.6 6.6-8.2 6.6-11.2a6.6 6.6 0 0 0-13.2 0C5.4 12.8 7.6 16.4 12 21Z"/><circle cx=12 cy=9.8 r=2.3 />',
 pla:'<path d="M6 21V4M6 5h11l-2.2 3.6L17 12.2H6"/>',
 out:'<path d="M5 4h9.5L19 8.5V20H5ZM14 4v5h5M8.5 13h7M8.5 16.5h5"/>',
 pdj:'<circle cx=12 cy=8 r=3.6 /><path d="M4.8 20c.5-4.2 3.2-6.5 7.2-6.5s6.7 2.3 7.2 6.5"/>',
 '':'<path d="M3.5 6.5h6l2 2.5h9v10h-17Z"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden=true>${NI[k]??NI['']}</svg>`;
const nPag=(t='',b='')=>({i:uid(),t,b});
const nNovo=()=>({v:1,ts:0,bk:0,f:[['PdMs','pdm'],['Locais','loc'],['Planos','pla'],['Outros','out']].map(([n,k])=>({i:uid(),n,k,p:[]}))});
/** Valida um caderno vindo de arquivo ou do navegador. Ids repetidos ganham outro. @returns {object|null} */
function nfix(o){if(!o||typeof o!='object'||!Array.isArray(o.f))return null;const T=v=>String(v??''),J=new Set(),id=v=>{v=cleanId(v);if(!v||J.has(v))v=uid();J.add(v);return v};
 return {v:1,ts:+o.ts||0,bk:+o.bk||0,f:o.f.filter(f=>f&&typeof f=='object').map(f=>({i:id(f.i),n:T(f.n)||'Sem nome',k:Object.hasOwn(NI,T(f.k))?T(f.k):'',p:(Array.isArray(f.p)?f.p:[]).filter(p=>p&&typeof p=='object').map(p=>({i:id(p.i),t:T(p.t),b:T(p.b)}))}))}}
const nRead=()=>{try{return nfix(JSON.parse(localStorage.getItem(NK)))}catch(e){return null}};
let N=nRead()||nNovo(),NH=[],nid,nd=false,ned=false,nfl=false; // nfl: a nota ocupa as duas páginas do livro
/** Grava o caderno. Independe do salvamento automático das fichas. @returns {boolean} */
function nsave(){clearTimeout(nid);nd=false;N.ts=Date.now();try{localStorage.setItem(NK,JSON.stringify(N));return true}catch(e){ok('Navegador sem armazenamento: exporte as anotações');return false}}
const nlater=()=>{nd=true;clearTimeout(nid);nid=setTimeout(nsave,500)};
/** Guarda o estado antes de mudar a estrutura (pastas, páginas, ordem). O texto tem o desfazer do próprio campo. */
const nmark=()=>{NH.push(JSON.stringify(N.f));if(NH.length>30)NH.shift()};
function nundo(){if(!NH.length)return ok('Nada para desfazer');N.f=JSON.parse(NH.pop());ned=false;nsave();render();ok('Desfeito')}
const nF=()=>N.f.find(f=>f.i==F.nf)||N.f[0],nP=()=>{const p=nF()?.p;return p?.find(x=>x.i==F.np)||p?.[0]};
const nWho=i=>N.f.find(f=>f.p.some(p=>p.i==i));
const fsave=()=>{try{localStorage.setItem('salcinzas_ui',JSON.stringify(F))}catch(x){}};
const pal=t=>(String(t).match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu)||[]).length;
const PW=new WeakMap;
/** Palavras de uma página. Só conta de novo quando o texto muda: o total do caderno é refeito a cada tecla. */
const palp=p=>{const c=PW.get(p);if(c?.[0]===p.b)return c[1];const n=pal(p.b);PW.set(p,[p.b,n]);return n};
/** Junta outro caderno ao atual: pastas pelo id ou pelo nome, páginas idênticas entram uma vez só, id repetido com texto diferente entra como página nova. */
function njoin(o){for(const f of o.f){let a=N.f.find(x=>x.i==f.i)||N.f.find(x=>x.n==f.n);if(!a)N.f.push(a={...f,p:[]});
  for(const p of f.p){if(N.f.some(x=>x.p.some(y=>y.t==p.t&&y.b==p.b)))continue;a.p.push(nWho(p.i)?nPag(p.t,p.b):p)}}}
async function nimp(o){const r=await ask('Como carregar estas anotações?',null,'Substituir','Juntar');if(!r)return;nmark();r==1?N.f=o.f:njoin(o);ned=false;nsave();render();ok('Anotações carregadas')}
const baixa=(t,n,ty)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:ty}));a.download=n;a.click();URL.revokeObjectURL(a.href)};
const nmd=()=>N.f.filter(f=>f.p.length).map(f=>`# ${f.n}\n\n`+f.p.map(p=>`## ${p.t||'Sem título'}\n\n${p.b}`.trim()).join('\n\n')).join('\n\n---\n\n')+'\n';
const nres=()=>{const n=N.f.reduce((a,f)=>a+f.p.length,0),w=N.f.reduce((a,f)=>a+f.p.reduce((a,p)=>a+palp(p),0),0);return `${fmt(n)} página${n==1?'':'s'}, ${fmt(w)} palavra${w==1?'':'s'}`};
// partes da tela: blocos das pastas, lista de páginas e página aberta
const nBl=()=>{const a=nF();return N.f.map(f=>`<div class="fb${f==a?' on':''}" data-n="nf:${f.i}" data-dg=f data-v="${f.i}"><button class=fbb data-a=nfs data-v="${f.i}"${f==a?' aria-current=true':''}>${ico(f.k)}<span>${esc(f.n)}</span></button>${f==a?`<button class=ic data-a=nm data-v="f:${f.i}" aria-expanded=false aria-label="Ações da pasta ${esc(f.n)}">&#8943;</button>`:''}</div>`).join('')+'<div class="fb new"><button class=fbb data-a=nfa><svg viewBox="0 0 24 24" aria-hidden=true><path d="M12 5v14M5 12h14"/></svg><span>Nova pasta</span></button></div>'};
const nLi=()=>{const f=nF(),a=nP();return !f?'<p class=em>Nenhuma pasta. Crie uma em Nova pasta.</p>':`<p class=lb>Pasta</p><h2>${esc(f.n)}</h2><ol class=pls>${f.p.map((p,k)=>`<li class="pr${p==a?' on':''}" data-n="np:${p.i}" data-dg=p data-v="${p.i}"><span class=gp aria-hidden=true></span><button class=prb data-a=nps data-v="${p.i}"${p==a?' aria-current=true':''}><span class=nn>${String(k+1).padStart(2,'0')}</span><span class=tt>${esc(p.t)}</span><span class=ld></span><span class=wc title=palavras>${fmt(palp(p))}</span></button><button class=ic data-a=nm data-v="p:${p.i}" aria-expanded=false aria-label="Ações da página ${esc(p.t)||'sem título'}">&#8943;</button></li>`).join('')}</ol><button class=mt data-a=npa>+ Nova página</button>`};
const MK=[['h','T','Título'],['b','<b>N</b>','Negrito (Ctrl+B)'],['i','<i>I</i>','Itálico (Ctrl+I)'],['s','<s>R</s>','Riscado'],['ul','•','Lista'],['ol','1.','Lista numerada'],['tk','☑&#xFE0E;','Tarefa'],['q','❝&#xFE0E;','Citação'],['a','Link','Link (Ctrl+K)'],['t','Tabela','Tabela'],['c','&lt;/&gt;','Código'],['hr','—','Linha divisória']];
const nPg=()=>{const p=nP();return !p?'<button class="vb sm" data-a=nvb>Páginas</button><p class=em>Nenhuma página nesta pasta.</p>':`<span class=rb aria-hidden=true></span><p class=lb>${esc(nF().n)}</p><input class=ntt data-nb=t value="${esc(p.t)}" placeholder="Sem título" aria-label="Título da página" autocomplete=off>
<div class=ntb><button class=vb data-a=nvb>Páginas</button><button class="${ned?'pri':''}" data-a=ned>${ned?'Concluir':'Editar'}</button><button class=nfb data-a=nfl aria-pressed=${nfl}>${nfl?'Voltar ao livro':'Tela cheia'}</button></div>
${ned?`<div class=mk role=toolbar aria-label=Formatação>${MK.map(([k,h,n])=>`<button data-mk=${k} title="${n}" aria-label="${n}">${h}</button>`).join('')}</div><textarea class=nta data-nb=b aria-label="Texto da página" placeholder="Sessões, pistas, contatos… Aceita Markdown.">${esc(p.b)}</textarea>`:`<div class=nv data-ndb>${md(p.b)||'<p class=em>Página vazia.</p>'}</div>`}`};
function notes(){return `<div class="nbk${F.nr?' rd':''}${S?'':' hs'}${nfl&&nP()?' fl':''}">${S?'':'<button class=bkh data-a=hm>Voltar ao início</button>'}<div class=nfs role=group aria-label=Pastas>${nBl()}</div>
<div class=bk><div class=bkw><section class=pgl aria-label=Páginas>${nLi()}</section><section class=pgr aria-label=Anotação>${nPg()}</section></div></div>
<div class=nft><span id=nre>${nres()}</span><button class=sm data-a=nex>Exportar</button><button class=sm data-a=nim>Carregar</button></div></div>`}
/** Troca de página ou pasta sem redesenhar o caderno: a folha da direita vira e, no celular, o livro desliza até ela. */
function nshow(l,d=1){if(l){$('.nfs').innerHTML=nBl();$('.pgl').innerHTML=nLi()}else{const a=nP();$$('.pr').forEach(e=>{const o=e.dataset.v==a?.i;e.classList.toggle('on',o);o?e.querySelector('.prb').setAttribute('aria-current',true):e.querySelector('.prb').removeAttribute('aria-current')})}
 const g=$('.pgr');g.innerHTML=nPg();g.scrollTop=0;$('.nbk').classList.toggle('rd',!!F.nr);if(!FSZ)$$('.nta').forEach(grow);fsave();
 if(RM.matches)return;const m=matchMedia('(max-width:760px)').matches;
 if(!m)g.animate({opacity:[0,1],transform:[`perspective(1500px) rotateY(${-13*d}deg)`,'none']},{duration:420,easing:E});if(l)for(const c of $('.pgl').children)c.animate({opacity:[0,1],translate:['-10px 0','0 0']},{duration:300,easing:E})}
/** Entra ou sai do modo de edição. */
function nedit(o,foco='.nta'){ned=o;const g=$('.pgr'),y=g.scrollTop;g.innerHTML=nPg();g.scrollTop=y;if(!FSZ)$$('.nta').forEach(grow);if(!RM.matches)for(const c of g.querySelectorAll('.mk,.nta,.nv'))c.animate({opacity:[0,1],translate:['0 6px','0 0']},{duration:260,easing:E});if(o)$(foco)?.focus({preventScroll:foco=='.nta'})}
/** Menu de uma pasta (f:id) ou página (p:id), no mesmo popover dos itens. mv: lista de pastas de destino. */
function nmenu(v,mv){const [t,i]=v.split(':'),m=$('#im'),A=t=='f'?N.f:nWho(i)?.p||[],k=A.findIndex(x=>x.i==i);m.dataset.v=v;
 m.innerHTML=mv?'<p class=lb>Mover para a pasta</p>'+N.f.map(f=>`<button data-a=nmt data-v="${f.i}"${f==nWho(i)?' disabled':''}>${esc(f.n)}</button>`).join('')
  :`<button data-a=nrn data-v="${v}">Renomear</button><button data-a=nup data-v="${v}"${k<1?' disabled':''}>Mover para cima</button><button data-a=ndn data-v="${v}"${k>A.length-2?' disabled':''}>Mover para baixo</button>${t=='p'&&N.f.length>1?`<button data-a=nto data-v="${v}">Mover para outra pasta…</button>`:''}<hr><button data-a=nxx data-v="${v}" class=bad>Excluir</button>`}
/** Leva a página i para a pasta f (no fim, ou na posição k). */
function nmove(i,f,k=1/0){const a=nWho(i);if(!a||!f)return;const p=a.p.splice(a.p.findIndex(p=>p.i==i),1)[0];f.p.splice(k,0,p)}
/** Ações do caderno. @returns {Promise<boolean>} se a ação era daqui */
async function nact(a,v,t,e){const [ty,i]=String(v||'').split(':'),R=()=>{nsave();render()};
 if(a=='nfs'){if(nF()?.i==v&&!F.nr)return true;F.nf=v;F.np='';F.nr=0;ned=nfl=false;$('.nbk').classList.remove('fl');nshow(1);return true}
 if(a=='nps'){const A=nF().p,k=x=>A.findIndex(p=>p.i==x),d=k(v)<k(nP()?.i)?-1:1;F.np=v;F.nr=1;ned=false;nshow(0,d);return true}
 if(a=='nvb'){F.nr=0;$('.nbk').classList.remove('rd');fsave();return true}
 if(a=='nfl'){nfl=!nfl;const g=$('.pgr'),x=g.getBoundingClientRect().left;$('.nbk').classList.toggle('fl',nfl);t.textContent=nfl?'Voltar ao livro':'Tela cheia';t.setAttribute('aria-pressed',nfl);if(!FSZ)$$('.nta').forEach(grow);
  if(!RM.matches){const b=g.getBoundingClientRect(),dx=(x-b.left)/(b.width/g.offsetWidth);if(nfl)g.animate({clipPath:[`inset(0 0 0 ${dx}px)`,'inset(0)']},{duration:380,easing:E});else $('.pgl').animate({opacity:[0,1]},{duration:320,easing:E});for(const c of g.children)c.animate({opacity:[0,1],translate:[(nfl?24:-24)+'px 0','0 0']},{duration:340,easing:E})}return true}
 if(a=='ned'){nedit(!ned);return true}
 if(a=='nfa'){const n=(await ask('Nome da nova pasta','','Criar'))?.trim();if(!n)return true;nmark();const f={i:uid(),n,k:'',p:[]};N.f.push(f);F.nf=f.i;F.np='';F.nr=0;ned=false;R();$(`.fb[data-v="${f.i}"]`)?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});return true}
 if(a=='npa'){nmark();const p=nPag();nF().p.push(p);F.np=p.i;F.nr=1;ned=true;R();$('.ntt').focus();return true}
 if(a=='nm'){const m=$('#im');if(m.matches(':popover-open')&&m.dataset.v==v){m.hidePopover();return true}ib?.setAttribute('aria-expanded',false);nmenu(v);m.showPopover({source:t});ib=t;if(!e.detail)m.querySelector('button').focus();return true}
 if(a=='nto'){nmenu(v,1);return true}
 if(a=='nmt'){const p=$('#im').dataset.v.split(':')[1];nmark();nmove(p,N.f.find(f=>f.i==v));R();ok('Página movida');return true}
 if(a=='nrn'){const x=ty=='f'?N.f.find(f=>f.i==i):nWho(i)?.p.find(p=>p.i==i),k=ty=='f'?'n':'t';if(!x)return true;const n=(await ask('Novo nome',x[k],'Renomear'))?.trim();if(n&&n!=x[k]){nmark();x[k]=n;R()}return true}
 if(a=='nup'||a=='ndn'){const A=ty=='f'?N.f:nWho(i).p,k=A.findIndex(x=>x.i==i),n=k+(a=='nup'?-1:1);if(n<0||n>=A.length)return true;nmark();A.splice(n,0,A.splice(k,1)[0]);R();return true}
 if(a=='nxx'){if(ty=='f'){const f=N.f.find(f=>f.i==i),n=f.p.length;if(n&&!await ask(`Excluir a pasta "${f.n}" com ${n} página${n>1?'s':''}?`,null,'Excluir'))return true;await gone($(`[data-n="nf:${i}"]`));nmark();N.f=N.f.filter(x=>x!=f)}
  else{await gone($(`[data-n="np:${i}"]`));nmark();const f=nWho(i);f.p=f.p.filter(p=>p.i!=i);F.nr=0}ned=false;R();ok('Excluída · “Desfazer” recupera');return true}
 if(a=='nex'){$('#iot').textContent='Exportar anotações';$('#iob').innerHTML='<button data-a=ndl>Salvar arquivo .json (para carregar de novo)</button><button data-a=ntx>Salvar texto .md (para ler em outro programa)</button>';$('#io').showModal();return true}
 if(a=='ndl'){N.bk=Date.now();nsave();baixa(JSON.stringify(N,null,1),'anotacoes-sal-e-cinzas.json','application/json');if(!S&&tab!='n')render();ok('Anotações exportadas');return true}
 if(a=='ntx'){baixa(nmd(),'anotacoes-sal-e-cinzas.md','text/markdown');ok('Anotações exportadas');return true}
 if(a=='nim'){$('#fi').click();return true}
 return false}
// ----- edição: barra de formatação, atalhos e continuação de listas -----
/** Troca o trecho a–b do campo por x. insertText mantém o Ctrl+Z do navegador. */
function troca(t,a,b,x,s,e=s){t.focus();t.setSelectionRange(a,b);if(!(x?document.execCommand('insertText',false,x):document.execCommand('delete'))){t.setRangeText(x,a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}t.setSelectionRange(s,e)}
function fmtMd(k){const t=$('.nta');if(!t)return;let a=t.selectionStart,b=t.selectionEnd;const v=t.value,s=v.slice(a,b),W={b:'**',i:'*',s:'~~'}[k];
 if(W||k=='c'&&!s.includes('\n')){const w=W||'`',n=w.length;return v.slice(a-n,a)==w&&v.slice(b,b+n)==w?troca(t,a-n,b+n,s,a-n,b-n):troca(t,a,b,w+(s||'texto')+w,a+n,a+n+(s||'texto').length)}
 if(k=='a'){const u=/^https?:\/\//.test(s),x=u?`[texto](${s})`:`[${s||'texto'}](https://)`;return u?troca(t,a,b,x,a+1,a+6):troca(t,a,b,x,a+x.length-1)}
 // as demais agem na linha inteira
 a=v.lastIndexOf('\n',a-1)+1;b=v.indexOf('\n',b);if(b<0)b=v.length;const L=v.slice(a,b).split('\n'),nl=a&&v[a-2]!='\n'?'\n':'';
 if(k=='hr'||k=='t'||k=='c'){const c=v.slice(a,b),x=k=='hr'?c+(c?'\n\n':nl)+'---\n':k=='t'?c+(c?'\n\n':nl)+'| Nome | Descrição |\n| --- | --- |\n|  |  |\n':'```\n'+c+'\n```';return troca(t,a,b,x,a+x.length)}
 const P={h:/^#{1,4}\s+/,ul:/^(\s*)[-*+]\s+(?!\[)/,ol:/^(\s*)\d+[.)]\s+/,tk:/^(\s*)[-*+]\s+\[[ x]\]\s+/,q:/^>\s?/}[k],LI=/^(\s*)(?:[-*+]\s+(?:\[[ x]\]\s+)?|\d+[.)]\s+)/;
 let x;if(k=='h'){const h=(L[0].match(/^#+/)||[''])[0].length;x=L.map((l,j)=>j?l:(h>2?'':'#'.repeat(h+1)+' ')+l.replace(P,''))}
 else if(L.every(l=>P.test(l)))x=L.map(l=>l.replace(P,'$1').replace('$1',''));
 else x=L.map((l,j)=>k=='q'?'> '+l:(l.match(/^\s*/)[0])+({ul:'- ',ol:j+1+'. ',tk:'- [ ] '}[k])+l.replace(LI,'').trimStart());
 x=x.join('\n');troca(t,a,b,x,a+(L.length>1?0:x.length),a+x.length)}
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-mk]'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(b)fmtMd(b.dataset.mk)});
document.addEventListener('dblclick',e=>{if(e.target.closest('[data-ndb]')&&!e.target.closest('a,input'))nedit(true)});
document.addEventListener('keydown',e=>{const t=e.target;if(!t.matches?.('.nta,.ntt'))return;
 if(t.matches('.ntt')){if(e.key=='Enter'){e.preventDefault();ned?$('.nta').focus():nedit(true)}return}
 if(e.key=='Escape'){e.stopPropagation();nedit(false);return}
 const k={b:'b',i:'i',k:'a'}[e.key.toLowerCase()];if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&k){e.preventDefault();return fmtMd(k)}
 const a=t.selectionStart,ini=t.value.lastIndexOf('\n',a-1)+1,l=t.value.slice(ini,a),m=l.match(/^(\s*)([-*+]|(\d+)[.)])(\s+)(\[[ xX]\]\s+)?/);
 if(e.key=='Enter'&&!e.shiftKey&&!e.isComposing&&m&&a==t.selectionEnd){e.preventDefault();
  if(l.length==m[0].length)return troca(t,ini,a,'',ini);const x='\n'+m[1]+(m[3]?+m[3]+1+m[2].slice(-1):m[2])+m[4]+(m[5]?'[ ] ':'');return troca(t,a,a,x,a+x.length)}
 if(e.key=='Tab'&&m){e.preventDefault();return e.shiftKey?l.startsWith('  ')&&troca(t,ini,ini+2,'',a-2):troca(t,ini,ini,'  ',a+2)}});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset.nb;if(!k)return;const p=nP();if(!p)return;p[k]=t.value;nlater();if(t.matches('.nta')&&!FSZ)grow(t);
 const r=$(`.pr[data-v="${p.i}"]`);if(r)k=='t'?r.querySelector('.tt').textContent=p.t:r.querySelector('.wc').textContent=fmt(palp(p));$('#nre').textContent=nres()});
// tarefa marcada na leitura: muda a linha no texto
document.addEventListener('change',e=>{const l=e.target.dataset.tk,p=nP();if(l==null||!p)return;const L=p.b.split('\n');L[l]=L[l].replace(/\[[ xX]\]/,e.target.checked?'[x]':'[ ]');p.b=L.join('\n');nlater()});
// ----- arrastar: pastas e páginas trocam de lugar enquanto o ponteiro passa. Página solta numa pasta muda de pasta -----
let dg=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('[data-dg]');if(!el||e.button||e.target.closest('.ic'))return;
 // no toque só a alça arrasta: o resto da linha continua rolando a lista
 if(e.pointerType=='touch'&&!e.target.closest('.gp'))return;const r=el.getBoundingClientRect();dg={el,x:e.clientX,y:e.clientY,gx:e.clientX-r.left,gy:e.clientY-r.top,id:e.pointerId,k:el.dataset.dg}});
document.addEventListener('pointermove',e=>{if(!dg||e.pointerId!=dg.id)return;const {el}=dg,z=el.getBoundingClientRect().width/el.offsetWidth||1;
 if(!dg.on){if(Math.hypot(e.clientX-dg.x,e.clientY-dg.y)<6)return;dg.on=1;el.classList.add('dgg');el.setPointerCapture(dg.id)}
 const pos=()=>{el.style.translate='none';const r=el.getBoundingClientRect();el.style.translate=(e.clientX-dg.gx-r.left)/z+'px '+(e.clientY-dg.gy-r.top)/z+'px'};pos();
 const alvo=dg.k=='p'?document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.matches('.fb[data-dg]')):null;$$('.fb.drop').forEach(x=>x!=alvo&&x.classList.remove('drop'));dg.to=alvo&&alvo.dataset.v!=nF().i?alvo:null;dg.to?.classList.add('drop');if(dg.to)return;
 const hz=getComputedStyle(el.parentElement).flexDirection=='row'&&dg.k=='f',B=[...el.parentElement.querySelectorAll(':scope>[data-dg]')].filter(x=>x!=el),R=B.map(x=>x.getBoundingClientRect()),
  k=R.findIndex(r=>hz?e.clientX<r.left+r.width/2:e.clientY<r.top+r.height/2),ref=k<0?B.at(-1)?.nextElementSibling:B[k];if(ref===el||(ref??null)===el.nextElementSibling)return;
 el.parentElement.insertBefore(el,ref??null);pos();if(!RM.matches)B.forEach((x,j)=>{const r=x.getBoundingClientRect(),dx=R[j].left-r.left,dy=R[j].top-r.top;if(dx||dy)x.animate({translate:[`${dx/z}px ${dy/z}px`,'0 0']},{duration:240,easing:E})})});
function dgEnd(e,cancela){if(!dg||e.pointerId!=dg.id)return;const {el,on,to,k}=dg;dg=null;if(!on)return;
 const mata=x=>{x.stopPropagation();x.preventDefault()};addEventListener('click',mata,{capture:true,once:true});setTimeout(()=>removeEventListener('click',mata,{capture:true}));
 if(!cancela){nmark();if(to){nmove(el.dataset.v,N.f.find(f=>f.i==to.dataset.v));ok('Página movida')}
  else{const A=k=='f'?N.f:nF().p,O=[...el.parentElement.querySelectorAll(':scope>[data-dg]')].map(x=>x.dataset.v);A.sort((a,b)=>O.indexOf(a.i)-O.indexOf(b.i))}nsave()}
 render()}
document.addEventListener('pointerup',e=>dgEnd(e));document.addEventListener('pointercancel',e=>dgEnd(e,1));
// outra aba gravou o caderno: atualiza aqui e preserva a página que está sendo escrita
addEventListener('storage',e=>{if(e.key!=NK)return;const o=nRead();if(!o)return;const p=ned&&nP();N=o;if(p){const q=nWho(p.i)?.p.find(x=>x.i==p.i);if(q){q.t=p.t;q.b=p.b}}else if(tab=='n'&&$('.nbk')&&!dg&&!document.activeElement?.matches('.ntt'))render()});

