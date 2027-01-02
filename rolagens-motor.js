// Adaptado da Ficha Caves & Hexes, idealizada e desenvolvida por Thomas Elmer (AGPL-3.0).
// Alterações de Sal & Cinzas em 01/01/2027. Ver LICENSE e README.md.
const Dz=(()=>{const {esc}=Fb,$i=id=>document.getElementById(id),RM=matchMedia('(prefers-reduced-motion: reduce)');
 const d=s=>1+Math.floor(Math.random()*s);
 // dado com modificadores colados (4d6k3, d6!, d20c19), Burning Wheel (B4), número ou operador
 const TK=/\s*(?:(\d*)d(\d+|%|f)((?:!\d*|ns|[kd][hl]?\d+|c\d+|[dt]?aro)*)|([bgw])(\d+)(!?)|(\d+)|(\+\+|--|<<|>>|<=|>=|[-+*\/()<>=]))/iy;
 /** Uma fórmula. O texto que sobra depois dela é rótulo. @returns {{v:string,t:string,d:object[]}} t: detalhe, ~x~ descartado, **x** destacado */
 function calc(src){let p=0;const all=[];
  const pk=()=>{TK.lastIndex=p;const m=TK.exec(src);return m&&{m,end:TK.lastIndex,op:m[8]}};
  const opIs=(...a)=>{const t=pk();return t&&a.includes(t.op)?(p=t.end,t):null};
  const fp=P=>'['+P.map(x=>{let s=x.s=='F'&&x.v>=-1&&x.v<=1?'−0+'[x.v+1]:String(x.v);if(x.b)s='**'+s+'**';return x.x?'~'+s+'~':s}).join(', ')+']';
  const tot=P=>P.reduce((a,x)=>a+(x.x?0:x.v),0);
  const cnt=(a,op,y)=>{const c=a.p.filter(x=>!x.x&&(op=='>>'?x.v>=y:x.v<=y)).length;return {v:c,t:`${a.t} ${op=='>>'?'≥':'≤'} ${y}: ${c} sucesso${c==1?'':'s'}`}};
  function dice(nS,sS,md){const n=nS?+nS:1,F=/f/i.test(sS),s=F?3:sS=='%'?100:+sS;
   if(n<1||n>100)throw Error('use de 1 a 100 dados');if(s<1||s>1e4)throw Error('use dados de 1 a 10.000 lados');
   let ex=0,ns=0,kd=null,cr=0,aro=0;
   for(const m of md.matchAll(/!(\d*)|ns|([kd])([hl]?)(\d+)|c(\d+)|[dt]?aro/gi)){const w=m[0].toLowerCase();
    if(w[0]=='!')ex=m[1]?+m[1]:s;else if(w=='ns')ns=1;else if(m[2]){const t=m[2].toLowerCase();kd=[t,m[3].toLowerCase()||(t=='k'?'h':'l'),+m[4]]}else if(m[5])cr=+m[5];else aro=1}
   if(ex&&(F||ex<2))throw Error('a explosão precisa de valor 2 ou mais');
   const P=[];let q=n,lim=100;
   const add=()=>{const v=F?d(3)-2:d(s);P.push({s:F?'F':s,n:v,v});if(ex&&v>=ex&&lim-->0)q++};
   while(q-->0)add();
   // Tunnels & Trolls (aro): todos iguais, rola o grupo de novo e soma
   for(let k=0,G=P;aro&&n>1&&k<20&&G.every(x=>x.n==G[0].n);k++){const i=P.length;q=n;while(q-->0)add();G=P.slice(i)}
   if(!ns)P.sort((a,b)=>b.v-a.v);
   if(kd){const [t,h,c]=kd,o=[...P].sort((a,b)=>a.v-b.v),L=o.length;
    (t=='k'?h=='h'?o.slice(0,Math.max(0,L-c)):o.slice(c):h=='h'?o.slice(Math.max(0,L-c)):o.slice(0,c)).forEach(x=>x.x=1)}
   if(cr)P.forEach(x=>x.b=x.n>=cr);
   all.push(...P);if(all.length>1e3)throw Error('dados demais numa rolagem');return {v:tot(P),t:fp(P),p:P}}
  function atom(){const t=pk();if(!t||t.op&&t.op!='(')throw Error('esperava um número ou um dado');p=t.end;const m=t.m;
   if(t.op){const a=sum();if(!opIs(')'))throw Error('falta fechar o parêntese');return {...a,t:'('+a.t+')'}}
   if(m[7])return {v:+m[7],t:m[7]};if(m[2])return dice(m[1],m[2],m[3]);
   return cnt(dice(m[5],'6',m[6]),'>>',{b:4,g:3,w:2}[m[4].toLowerCase()])}
  const un=()=>opIs('-')?(a=>({v:-a.v,t:'−'+a.t}))(un()):atom();
  function pool(){let a=un(),t;while(t=opIs('++','--','<<','>>')){const b=un();if(!a.p)throw Error(t.op+' precisa de dados à esquerda');
    if(t.op=='++'||t.op=='--'){a.p.forEach(x=>x.v+=t.op=='++'?b.v:-b.v);a={v:tot(a.p),t:fp(a.p),p:a.p}}else a=cnt(a,t.op,b.v)}return a}
  function prod(){let a=pool(),t;while(t=opIs('*','/')){const b=pool();if(t.op=='/'&&!b.v)throw Error('divisão por zero');a={v:t.op=='*'?a.v*b.v:Math.floor(a.v/b.v),t:a.t+' '+t.op+' '+b.t}}return a}
  function sum(){let a=prod(),t;while(t=opIs('+','-')){const b=prod();a={v:t.op=='+'?a.v+b.v:a.v-b.v,t:a.t+(t.op=='+'?' + ':' − ')+b.t}}return a}
  // comparação só no fim, como no Rollem
  const a=sum(),t=opIs('<','<=','>','>=','=');
  if(!t)return {v:String(a.v),t:a.t,d:all};
  const b=sum(),ok={'<':a.v<b.v,'<=':a.v<=b.v,'>':a.v>b.v,'>=':a.v>=b.v,'=':a.v==b.v}[t.op];
  return {v:ok?'Sucesso':'Falha',t:`${a.t} → ${a.v} ${t.op} ${b.v}`,d:all}}
 /** Entrada completa: N#fórmula repete, [fórmula] no meio do texto rola cada colchete. @returns {{v,r,d}} */
 function evalAll(src){src=String(src).trim();if(!src)throw Error('digite uma fórmula');
  const R=[],j=v=>({v,r:R.map(o=>o.t).join(' · '),d:R.flatMap(o=>o.d)});
  if(/\[[^\]]+\]/.test(src))return j(src.replace(/\[([^\]]+)\]/g,(_,x)=>{const o=calc(x);R.push(o);return '['+o.v+']'}));
  const m=src.match(/^(\d+)\s*#\s*([^]+)$/);
  if(m){if(m[1]<1||m[1]>20)throw Error('repita de 1 a 20 vezes');for(let k=0;k<m[1];k++)R.push(calc(m[2]));return j(R.map(o=>o.v).join(', '))}
  R.push(calc(src));return j(R[0].v)}

 // ----- desenho: um polígono por tipo de dado, número no meio -----
 const ng=(n,r=47)=>Array.from({length:n},(_,k)=>{const a=(k/n-.25)*2*Math.PI;return (50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1)}).join(' ');
 const CI='<circle cx=50 cy=50 r=44 />',SQ='<rect x=7 y=7 width=86 height=86 rx=14 />';
 const SH={2:CI,4:'<polygon points="50,5 96,90 4,90"/>',6:SQ,8:`<polygon points="${ng(4)}"/>`,10:'<polygon points="50,4 95,41 50,96 5,41"/>',12:`<polygon points="${ng(5)}"/>`,
  20:`<polygon points="${ng(6)}"/><polygon class=dz-in points="${ng(3,30)}"/>`,100:`<polygon points="${ng(10)}"/>`,F:SQ};
 const face=(s,n)=>s=='F'?'−0+'[n+1]||String(n):String(n);
 const cls=x=>'dz-die'+(x.x?' x':'')+(x.s==20&&x.n==20?' mx':x.s==20&&x.n==1?' mn':'');
 const die=x=>`<span class="${cls(x)}"><svg viewBox="0 0 100 100">${SH[x.s]||CI}<text x=50 y=${x.s==4?64:52} style=font-size:${x.s==4||x.s>=100?30:40}px>${face(x.s,x.n)}</text></svg><small>${x.s=='F'?'dF':'d'+x.s}</small></span>`;
 /** Desenha os dados em el e gira cada um com o número trocando até parar. Resolve quando todos param. */
 function anim(el,D){if(!el)return Promise.resolve();const L=D.slice(0,40);
  el.innerHTML=L.map(x=>die({s:x.s,n:x.n})).join('')+(D.length>40?`<span class=dz-n>+${D.length-40}</span>`:'');
  return Promise.all(L.map((x,i)=>new Promise(res=>{const e=el.children[i],t=e.querySelector('text'),fin=()=>{t.textContent=face(x.s,x.n);e.className=cls(x);res()};
   if(RM.matches)return fin();
   const ms=560+Math.min(i,12)*45,iv=setInterval(()=>t.textContent=face(x.s,x.s=='F'?d(3)-2:d(x.s)),55);
   e.firstChild.animate([{transform:`rotate(${(i%2?1:-1)*(300+d(240))}deg) scale(.55)`,opacity:.3},{transform:'none',opacity:1}],{duration:ms,easing:'cubic-bezier(.2,.9,.25,1)'});
   setTimeout(()=>{clearInterval(iv);fin()},ms*.8)})))}
 // dados guardados como "6:3 6:1x 20:17": lados, valor natural e x se descartado. Até 40
 const pack=D=>D.slice(0,40).map(x=>x.s+':'+x.n+(x.x?'x':'')).join(' ');
 const unpack=s=>String(s||'').split(' ').map(w=>{const [a,b]=w.split(':');return {s:a=='F'?'F':+a,n:parseInt(b),x:w.endsWith('x')}}).filter(x=>Number.isFinite(x.n)&&(x.s=='F'||x.s>0));

 // ----- histórico: rolagens/CHAVE = {q quem, p personagem, e fórmula, v resultado, r detalhe, d dados, m mestre, t horário do servidor} -----
 const cfg={who:()=>({q:'Sem nome',p:''}),cls:{btn:'',card:'',pri:''},log:null,fail:null,oc:null,ex:''}; // oc: {on, r: rolagens ocultas, salva}, só no mestre. ex: controles extras da aba
 const LH='salcinzas_rolagens';let R=(()=>{try{return !FB&&JSON.parse(localStorage.getItem(LH))||{}}catch{return {}}})(),st=null,last=null,lim=200,ld=0,seq=0;const own=new Set();
 const mk=r=>esc(r).replace(/~([^~]*)~/g,'<s>$1</s>').replace(/\*\*([^*]*)\*\*/g,'<b>$1</b>');
 const who=x=>esc(x.q)+(x.p?' · '+esc(x.p):'');
 const HM=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit'}),DM=new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit'});
 const when=(t,hoje=new Date().toDateString())=>{const D=new Date(+t||0),h=HM.format(D);return D.toDateString()==hoje?h:DM.format(D)+' '+h};
 /** Mostra a rolagem k no topo. a: anima os dados e só então revela o resultado. */
 function show(k,a){const x=R[k],v=$i('dzv');if(!x||!v)return;const D=unpack(x.d),n=++seq,
  fill=()=>{if(n!=seq)return;const o=D.length==1&&D[0].s==20?D[0].n:0;v.textContent=x.v;v.className='dz-v'+(String(x.v).length>12?' long':'')+(o==20?' mx':o==1?' mn':'');
   $i('dzd').innerHTML=`<span>${mk(x.r)}</span><small>${who(x)} · ${esc(x.e)}</small>`};
  if(!a){$i('dzt').innerHTML=D.slice(0,40).map(die).join('');return fill()}
  v.textContent='…';v.className='dz-v';$i('dzd').innerHTML='';anim($i('dzt'),D).then(fill)}
 let hq=0;
 /** Redesenha o histórico no próximo quadro: a rolagem e o eco dela no servidor viram um redesenho só. */
 const hist=()=>hq||=requestAnimationFrame(()=>{hq=0;hist1()});
 function hist1(){const h=$i('dzh');if(!h)return;const now=Date.now(),hj=new Date().toDateString(),L=Object.entries(R).filter(([,x])=>x&&typeof x=='object'&&now-(+x.t||0)<Fb.MES).sort((a,b)=>(+b[1].t||0)-(+a[1].t||0));
  h.innerHTML=L.slice(0,lim).map(([,x])=>`<li${x.m?' class=dz-m':''}><div class=dz-hq><b>${who(x)}</b><time>${when(x.t,hj)}</time></div><div><b class=dz-hv>${esc(x.v)}</b> <span class=dz-hr>${esc(x.e)}: ${mk(x.r)}</span>${x.f?' <span class=dz-bad>não enviada</span>':''}${x.oc?' <span class=dz-bad>oculta</span>':''}</div></li>`).join('')||`<li class=dz-e>${FB?'Nenhuma rolagem nos últimos 30 dias.':'Nenhuma rolagem.'}</li>`;
  h.nextElementSibling.hidden=L.length<=lim;
  $i('dzs').textContent=!FB?'só neste aparelho':st?.er?'sem conexão, tentando de novo':st?.on?'ao vivo · últimos 30 dias':'conectando…'}
 /** Grava a rolagem x ({q,p,e,v,r,d,m}) e mostra na hora. A chave é feita aqui para o eco do servidor não animar de novo. */
 function post(x){const k=Fb.key(),o={q:String(x.q),p:String(x.p||''),e:String(x.e),v:String(x.v),r:String(x.r),d:pack(x.d||[]),...(x.m?{m:1}:{}),...(cfg.oc?.on?{oc:1}:{})};
  own.add(k);R[k]={...o,t:Date.now()};if(!FB)try{localStorage.setItem(LH,JSON.stringify(Object.fromEntries(Object.entries(R).slice(-100))))}catch{}last=k;show(k,1);hist();cfg.log?.(o);
  if(o.oc){cfg.oc.r[k]=R[k];cfg.oc.salva()}else if(FB)Fb.send('rolagens/'+k,'PUT',{...o,t:{'.sv':'timestamp'}}).catch(()=>{if(R[k])R[k].f=1;hist();cfg.fail?.()});return k}
 function roll(src){let o;try{o=evalAll(src)}catch(x){const v=$i('dzv');if(v){v.textContent='erro';v.className='dz-v';$i('dzd').innerHTML=`<span>${esc(x.message)}</span>`}return}
  post({...cfg.who(),e:String(src).trim(),...o})}
 // rolagem nova de outra pessoa, ao vivo: anima também
 const onEv=(o,p,v)=>{R=Object.assign(o,cfg.oc?.r);if(ld&&/^\/[^/]+$/.test(p||'')&&v&&typeof v=='object'&&!own.has(p.slice(1)))show(last=p.slice(1),1);ld=1;hist()};
 /** Depois de pôr view() na página: abre a escuta (uma vez) e preenche resultado e histórico. */
 function mount(){if(!st&&FB)st=Fb.listen('rolagens',onEv);const w=cfg.who(),e=$i('dzw');if(e)e.textContent='Rolando como '+w.q+(w.p?' · '+w.p:'');if(last)show(last);hist1()}
 const HELP=[['d20 · 3d6 · d%','dados de Y lados. d% é d100'],['2d6+3 · d8*2 · (d6+1)/2','conta com + − * / e parênteses. A divisão arredonda para baixo'],
  ['4d6k3 · 2d20kl1','mantém os maiores (k ou kh) ou os menores (kl)'],['4d6d1 · 4d6dh1','descarta os menores (d ou dl) ou os maiores (dh)'],
  ['d6! · d10!8','explode no máximo, ou no valor dado ou acima: rola mais um'],['d20c19','destaca 19 ou mais'],['4d6++1 · 4d6--1','soma ou subtrai de cada dado'],
  ['10d6>>5 · 10d6<<2','conta os dados ≥ 5 ou ≤ 2'],['d20+5 >= 15','compara no fim (<, <=, >, >=, =): Sucesso ou Falha'],['6#4d6d1','repete 6 vezes'],
  ['4dF','Fate: −, 0 ou +'],['B4 · G4 · W4','Burning Wheel: 4d6 contando ≥ 4, ≥ 3 ou ≥ 2. Com ! explode'],['2d6daro','rola o grupo de novo e soma quando todos saem iguais'],
  ['4d6ns','não ordena os dados'],['d20+2 ataque','o texto depois da fórmula vira rótulo'],['ataquei [d20+2] e causei [d8]','rola cada colchete no meio do texto']];
 const view=()=>{const c=cfg.cls;return `<div class=dz><section class="${c.card}"><div class=dz-tray id=dzt aria-hidden=true></div><div class=dz-res aria-live=polite><div class=dz-v id=dzv>—</div><div class=dz-d id=dzd></div></div>
<form id=dzf class=dz-f><input name=x aria-label="Fórmula dos dados" placeholder="ex.: 2d6+3, 4d6k3, d20 ataque" autocomplete=off spellcheck=false><button class="${c.pri}">Rolar</button></form>
<div class=dz-k>${[2,4,6,8,10,12,20,100].map(s=>`<button type=button class="${c.btn}" data-dz=d${s}>d${s}</button>`).join('')}</div><p class=dz-w id=dzw></p>${cfg.ex}</section>
<section class="${c.card}"><h3 class=dz-t>Histórico <small id=dzs></small></h3><ol class=dz-h id=dzh></ol><button type=button class="${c.btn} dz-more" data-dz=+ hidden>Mostrar mais antigas</button></section>
<details class="${c.card} dz-help"><summary>Comandos</summary><div><dl>${HELP.map(([a,b])=>`<dt><code>${a.split(' · ').join('</code> <code>')}</code></dt><dd>${b}</dd>`).join('')}</dl><p>Dados riscados foram descartados.</p></div></details></div>`};
 document.addEventListener('submit',e=>{if(e.target.id!='dzf')return;e.preventDefault();roll(e.target.x.value)});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-dz]');if(!b)return;if(b.dataset.dz=='+'){lim+=200;hist()}else roll(b.dataset.dz)});
 return {cfg,view,mount,post,anim,d,calc:evalAll}})();
