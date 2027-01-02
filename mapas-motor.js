// Adaptado da Ficha Caves & Hexes, idealizada e desenvolvida por Thomas Elmer (AGPL-3.0).
// Alterações de Sal & Cinzas em 01/01/2027. Ver LICENSE e README.md.
const Mp=(()=>{
 const T={c:'comunitário',p:'pessoal'},L={c:{},p:{}},TIPOS=['rectangle','diamond','ellipse','arrow','line','freedraw','text','image','frame'];
 let cur=null,host=null,seq=0,lc=null,lib=null,erro='',lidos=0;
 // ----- armazenamento -----
 const idb=(st,modo,f)=>new Promise((ok,no)=>{const o=indexedDB.open('salcinzas-mapas',2);o.onupgradeneeded=()=>['m','c','f'].forEach(n=>o.result.objectStoreNames.contains(n)||o.result.createObjectStore(n));o.onerror=()=>no(o.error);
  o.onsuccess=()=>{const d=o.result,t=d.transaction(st,modo),r=f(t.objectStore(st));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
 const put=(st,k,v)=>idb(st,'readwrite',s=>s.put(v,k)),TS={'.sv':'timestamp'},faixa=i=>IDBKeyRange.bound(i+'/',i+'/\uffff');
 /** Muda os dados do mapa. O horário dos comunitários é o do servidor. */
 const muda=async(k,i,o)=>{if(k=='c')await Fb.send('mapas/'+i,'PATCH',o);else{L.p[i]={...L.p[i],...o};await put('m',i,L.p[i])}};
 const agora=k=>k=='c'?TS:Date.now(),nome=n=>String(n||'').trim().slice(0,80);
 /** Um elemento vindo do servidor, ou null se for inválido. Sem type é um elemento apagado. */
 function le(id,j){let o;try{o=JSON.parse(j)}catch(e){}return o&&typeof o=='object'&&o.id===id&&Number.isFinite(o.version)&&Number.isFinite(o.versionNonce)&&(o.isDeleted||TIPOS.includes(o.type))?o:null}
 const r2=n=>Math.round(n*100)/100;
 /** Elemento em JSON para o servidor. O traço livre guarda até 15 casas decimais por ponto e é a maior parte de um mapa: vai com 2. */
 const js=e=>JSON.stringify(e.type=='freedraw'?{...e,points:e.points.map(p=>p.map(r2)),pressures:e.pressures?.map(r2)}:e);
 const porOrdem=(a,b)=>(a.index||'')<(b.index||'')?-1:1;
 const arq=j=>{let o;try{o=JSON.parse(j)}catch(e){}return o&&/^data:image\//.test(o.dataURL)?{id:String(o.id),dataURL:o.dataURL,mimeType:String(o.mimeType),created:+o.created||0}:null};
 /** Desenho inteiro de um mapa, para copiar e exportar. */
 async function conteudo(k,i){if(k=='p'){const [d,A]=await Promise.all([idb('c','readonly',s=>s.get(i)),idb('f','readonly',s=>s.getAll(faixa(i)))]);if(d?.f){for(const x of Object.values(d.f)){await put('f',i+'/'+x.id,x);A.push(x)}await put('c',i,{e:d.e,g:d.g})} // formato anterior: imagens junto do desenho
  return {e:[],...d,f:Object.fromEntries(A.map(x=>[x.id,x]))}}const [e,f]=await Promise.all([Fb.get('mapae/'+i),Fb.get('mapaf/'+i)]);
  return {e:Object.entries(e||{}).map(([i,j])=>le(i,j)).filter(x=>x&&!x.isDeleted).sort(porOrdem),f:Object.fromEntries(Object.entries(f||{}).map(([i,j])=>[i,arq(j)]).filter(([,x])=>x))}}
 /** Imagem grande vira WebP antes de ir para o servidor: o plano gratuito guarda 1 GB. */
 async function reduz(f){if(f.dataURL.length<6e5||f.mimeType=='image/svg+xml')return f;const im=new Image;im.src=f.dataURL;await im.decode();const z=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*z;c.height=im.height*z;
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/webp',.8);return d.length<f.dataURL.length?{...f,dataURL:d,mimeType:'image/webp'}:f}
 async function cria(k,n,d){const i=uid(),m={n:nome(n)||'Sem nome',t:agora(k),m:agora(k)};
  if(k=='p'){navigator.storage?.persist?.();if(d){for(const x of Object.values(d.f||{}))await put('f',i+'/'+x.id,x);await put('c',i,{e:d.e,g:d.g})}L.p[i]=m;await put('m',i,m);return i}
  await Fb.send('mapas/'+i,'PUT',m);L.c[i]={n:m.n,t:Date.now(),m:Date.now()};if(d){for(const f of Object.values(d.f||{}))await Fb.send('mapaf/'+i+'/'+f.id,'PUT',JSON.stringify(await reduz(f)));
   for(let a=0;a<d.e.length;a+=200)await Fb.send('mapae/'+i,'PATCH',Object.fromEntries(d.e.slice(a,a+200).map(e=>[e.id,js(e)])))}return i}
 const velho=m=>m.x&&m.x<Date.now()-Fb.MES;
 /** Carrega os pessoais e escuta os comunitários. Quem abre a aba apaga de vez o que está na lixeira há mais de 30 dias. */
 function liga(){if(!lidos){lidos=1;(async()=>{const [k,v]=await Promise.all([idb('m','readonly',s=>s.getAllKeys()),idb('m','readonly',s=>s.getAll())]);
    k.forEach((i,j)=>{if(velho(v[j])){idb('m','readwrite',s=>s.delete(i));idb('c','readwrite',s=>s.delete(i));idb('f','readwrite',s=>s.delete(faixa(i)))}else L.p[i]=v[j]});mostra()})().catch(()=>{erro='p';mostra()})}
  if(!lc&&FB){let limpo=0;lc=Fb.listen('mapas',(o,p)=>{const on=p!=null;erro=on?'':'c';if(on)L.c=Object.fromEntries(Object.entries(o).filter(([,m])=>m&&typeof m.n=='string'));
    if(on&&!limpo){limpo=1;const v=Object.keys(L.c).filter(i=>velho(L.c[i]));if(v.length)Fb.send('','PATCH',Object.fromEntries(v.flatMap(i=>[['mapas/'+i,null],['mapae/'+i,null],['mapaf/'+i,null]]))).catch(()=>{})}
    const m=cur?.k=='c'&&L.c[cur.i];if(m)cur.visto=1;if(on&&cur?.visto&&(!m||m.x)){ok('Este mapa foi para a lixeira');sai();F.mp='';fsave();if(tab=='m')render();return}mostra()})}}
 /** Redesenha a lista, se ela está na tela. */
 const mostra=()=>{if(tab=='m'&&!F.mp&&$('#mpl')){const f=flip();$('#mpl').outerHTML=lista();f()}};
 const quando=t=>{const d=Math.floor((Date.now()-t)/864e5);return !t?'':d<1?'alterado hoje':`alterado há ${d} dia${d>1?'s':''}`};
 function lista(){const bloco=(k,t,d)=>{const A=Object.entries(L[k]).sort(([,a],[,b])=>b.m-a.m),V=A.filter(([,m])=>!m.x),X=A.filter(([,m])=>m.x&&!velho(m));
   if(k=='c'&&!FB)return `<section class=cd><h2>${t}</h2><p class=mut>${d}</p><p class=em>Desligados: esta cópia da ficha não tem servidor configurado.</p></section>`;
   return `<section class=cd><h2>${t}<button class=sm data-a=mpn data-v=${k}>Criar mapa</button></h2><p class=mut>${d}</p>${k=='c'&&erro=='c'?'<p class=warn>Sem acesso aos mapas comunitários. Verifique a conexão. Se continuar, confira se as regras do README foram publicadas no Firebase.</p>':''}${k=='p'&&erro=='p'?'<p class=warn>Este navegador não permite guardar mapas.</p>':''}
<ul class=mpu>${V.map(([i,m])=>`<li data-n="mp:${i}"><button class=mpb data-a=mpa data-v="${k}:${i}"><span>${esc(m.n)}</span><small>${quando(m.m)}</small></button><button class=ic data-a=mpm data-v="${k}:${i}" aria-expanded=false aria-label="Ações de ${esc(m.n)}">&#8943;</button></li>`).join('')}</ul>${V.length?'':'<p class=em>Nenhum mapa.</p>'}
${k=='p'?'<button class=sm data-a=mpc>Carregar arquivo</button>':''}${X.length?`<details class=rf ${dk('mx'+k)}><summary>Lixeira (${X.length})</summary><div><p class=note style=margin:0>Apagados de vez 30 dias depois da exclusão.</p>${X.map(([i,m])=>`<div class=kr><span>${esc(m.n)}<small>${Math.max(0,30-Math.floor((Date.now()-m.x)/864e5))} dias restantes</small></span><button class=sm data-a=mpr data-v="${k}:${i}">Restaurar</button></div>`).join('')}</div></details>`:''}</section>`};
  return `<div id=mpl class=g>${bloco('c','Mapas comunitários','Todos os jogadores veem e editam, ao vivo.')}${bloco('p','Mapas pessoais','Ficam só neste navegador. Exporte para guardar uma cópia ou levar a outro aparelho.')}</div>`}
 const dado=v=>{const [k,i]=String(v||'').split(':');return T[k]&&{k,i,m:L[k][i]}};
 function vista(){if(!FB&&F.mp?.startsWith('c:'))F.mp='';if(!F.mp)return (S?'':'<button class=bkh data-a=hm>Voltar ao início</button>')+lista();
  return `<div class=mpe><div class=mpt><button data-a=mpv>Voltar aos mapas</button><b id=mpn>${esc(dado(F.mp)?.m?.n||'')}</b><span class=mut id=mps role=status></span></div><div id=mph><p class=em>Abrindo o mapa…</p></div></div>`}
 // ----- editor -----
 const SRC='editor.js';
 const est=t=>{const e=$('#mps');if(e&&e.textContent!=t)e.textContent=t};
 const carrega=()=>window.EX?Promise.resolve():lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=SRC;s.onload=ok;s.onerror=()=>{lib=null;s.remove();no(Error())};document.head.append(s)});
 const escuro=()=>{const t=document.documentElement.dataset.t;return t?t!='branco':matchMedia('(prefers-color-scheme:dark)').matches};
 /** Depois de cada render(): devolve o editor aberto à página, abre o mapa de F.mp ou, fora da aba, fecha tudo. */
 function depois(){if(tab!='m'){sai();lc?.close();lc=null;return}liga();
  if(!F.mp){if(!window.EX&&!$('#mpf'))document.head.append(Object.assign(document.createElement('link'),{id:'mpf',rel:'prefetch',href:SRC}));return} // baixa o editor enquanto o jogador escolhe o mapa
  if(cur&&cur.v==F.mp){$('#mph').replaceWith(host);return}abre()}
 async function abre(){sai();const n=++seq,v=F.mp,[k,i]=v.split(':'),fora=t=>{if(n==seq)$('#mph').innerHTML=`<p class=em>${t}</p>`};
  try{await carrega()}catch(e){return fora('O editor não carregou. Verifique a conexão e se o arquivo editor.js está na mesma pasta.')}
  if(k=='p'){let d,m;try{[d,m]=await Promise.all([conteudo('p',i),idb('m','readonly',s=>s.get(i))])}catch(e){}if(!m)return fora('Mapa não encontrado neste navegador.');if(n!=seq)return;$('#mpn').textContent=m.n;L.p[i]=m;
   // imagem que saiu do desenho é apagada só na abertura seguinte, para o desfazer funcionar
   const u=new Set(d.e.map(e=>e.fileId));for(const a in d.f)if(!u.has(a)){delete d.f[a];idb('f','readwrite',s=>s.delete(i+'/'+a)).catch(()=>{})}monta({v,k,i,fs:new Set(Object.keys(d.f))},d.e,d.f,d.g);est('Salvo neste navegador');return}
  let c;c={v,k,i,srv:new Map,fs:new Set,sb:new Map,eco:new Set,and:new Set,fila:new Map,tr:[],pts:new Map,gente:new Set,oi:1};c.st=Fb.listen('mapae/'+i,(o,p,d,ev)=>{if(n!=seq)return c.st?.close();
   if(p==null){est('Sem conexão. As mudanças vão quando ela voltar');if(!cur)fora('Sem acesso a este mapa. Verifique a conexão.');return}
   const E=p=='/'?Object.entries(d||{}):[[p.slice(1),d]];if(cur==c){
    // ponteiros que vêm na releitura do mapa inteiro são de antes
    if(ev=='put'&&p=='/'){c.oi=1;marca(c)}else for(const [i,j] of E)if(i[0]=='~')ponteiro(c,i,j);
    recebe(c,E.filter(([i])=>i[0]!='~'));est('Ao vivo');return}
   const R=E.map(([i,j])=>le(i,j)).filter(Boolean);R.forEach(x=>c.srv.set(x.id,[x.version,x.versionNonce]));const nm=L.c[i]?.n;if(nm)$('#mpn').textContent=nm;monta(c,R.filter(x=>!x.isDeleted).sort(porOrdem),{});est('Ao vivo')},1)}
 function monta(c,e,f,g){cur=c;host=document.createElement('div');host.id='mph';$('#mph').replaceWith(host);entradas(host);c.root=EX.createRoot(host);
  c.ini={elements:EX.restoreElements(e,null),files:f,appState:{gridModeEnabled:true,currentItemRoughness:0,currentItemRoundness:'sharp',currentItemFontFamily:EX.FONT_FAMILY.Nunito,...(g?{viewBackgroundColor:g}:{})},scrollToContent:true};desenha()}
 /** Opções do Excalidraw que estavam no menu do botão direito: nome e atalho. O Excalidraw não traduz metade delas. */
 const OP={copyAsPng:['Copiar como PNG','Shift+Alt+C'],copyAsSvg:['Copiar como SVG'],copyText:['Copiar como texto'],gridMode:['Grade',"Ctrl+'"],objectsSnapMode:['Alinhar aos objetos','Alt+S'],zenMode:['Modo zen','Alt+Z'],viewMode:['Só visualizar','Alt+R'],stats:['Medidas do mapa e das formas','Alt+/'],unlockAllElements:['Desbloquear tudo']};
 // a ação parte do estado do editor na hora em que roda: antes de o menu fechar, ela o reabriria
 function Opcao({c,n}){const A=c.api.actionManager,a=A.actions[n],s=c.api.getAppState(),on=a.checked?.(s);
  return A.isActionEnabled(a)&&!(s.viewModeEnabled&&a.viewMode===false)?EX.React.createElement(EX.MainMenu.Item,{icon:a.icon,shortcut:OP[n][1],selected:on,'aria-pressed':on,onSelect:()=>setTimeout(()=>A.executeAction(a,'contextMenu'))},OP[n][0]):null}
 function desenha(){const c=cur;if(!c)return;const h=EX.React.createElement,M=EX.MainMenu,D=M.DefaultItems,op=(...N)=>N.map(n=>h(Opcao,{key:n,c,n}));
  c.root.render(h(EX.React.Fragment,null,h('div',{className:'mpc',ref:e=>c.cam=e}),h(EX.Excalidraw,{initialData:c.ini,theme:escuro()?'dark':'light',langCode:'pt-BR',name:$('#mpn')?.textContent||L[c.k][c.i]?.n||'Mapa',excalidrawAPI:a=>c.api=a,onChange:(e,s)=>mudou(c,e,s),...(c.k=='c'?{onPointerUpdate:x=>mexe(c,x.pointer),onScrollChange:(x,y,z)=>{c.vista=[x,y,z.value];if(c.pts.size)alinha(c)}}:{}),autoFocus:true,aiEnabled:false,validateEmbeddable:false,
   UIOptions:{canvasActions:{loadScene:false,export:false,saveToActiveFile:false,toggleTheme:false}}},h(M,null,h(D.SaveAsImage),op('copyAsPng','copyAsSvg','copyText'),h(M.Separator),op('gridMode','objectsSnapMode','zenMode','viewMode','stats'),h(M.Separator),op('unlockAllElements'),c.k=='p'&&h(D.ClearCanvas),h(D.Help),h(M.Separator),h(D.ChangeCanvasBackground)))))}
/** Ctrl de verdade. O gesto de pinça do touchpad também chega como roda com ctrlKey, sem a tecla. */
 let ctrl=false;for(const t of ['keydown','keyup'])document.addEventListener(t,e=>ctrl=e.ctrlKey||e.metaKey,true);
 /** Troca comandos do mouse antes de o Excalidraw ver: a roda dá zoom e Ctrl + roda move a vista. O botão direito arrasta a vista, como o do meio, e sem arrastar abre o menu. */
 function entradas(H){let dir=0;const tela=e=>e.target.tagName=='CANVAS';
  H.addEventListener('wheel',e=>{if(!e.isTrusted||e.shiftKey||!tela(e)&&e.target.tagName!='TEXTAREA')return;e.preventDefault();e.stopPropagation();const pinca=e.ctrlKey&&!ctrl;
   e.target.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,deltaX:e.deltaX,deltaY:e.deltaY,ctrlKey:pinca||!(e.ctrlKey||e.metaKey)}))},{capture:true,passive:false});
  H.addEventListener('pointerdown',e=>{if(e.button!=2||!tela(e))return;e.stopPropagation();dir=1;const T=e.target,{clientX:x,clientY:y}=e;
   T.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,clientX:x,clientY:y,button:1,buttons:4}));
   addEventListener('pointerup',u=>{setTimeout(()=>dir=0,50);if(Math.hypot(u.clientX-x,u.clientY-y)<5)setTimeout(()=>T.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:u.clientX,clientY:u.clientY,button:2})))},{once:true,capture:true})},true);
  // o menu do navegador vem ao apertar (Mac e Linux) ou ao soltar (Windows). Quem abre o do mapa é o pointerup acima
  H.addEventListener('contextmenu',e=>{if(dir&&e.isTrusted){e.preventDefault();e.stopPropagation()}},true)}
 const soma=e=>e.reduce((a,x)=>a+x.version+x.versionNonce%997,e.length);
 function mudou(c,e,s){if(c!=cur)return;if(c.k=='c'&&c.oi)marca(c);c.s=s;const v=soma(e)+s.viewBackgroundColor;if(v==c.vs)return;const n=c.vs==null;c.vs=v;if(n&&c.k=='c')imagens(c);if(n||!c.api)return; // a primeira chamada é a abertura
  if(c.k=='c'){c.mu=1;marca(c);return}
  est('Salvando…');
  // pessoal: grava quando o jogador para por 0,9 s, ou a cada 4 s se ele não parar
  clearTimeout(c.t);c.t0??=Date.now();c.t=setTimeout(()=>grava(c),Math.max(0,Math.min(900,c.t0+4e3-Date.now())))}
/** Comunitário: envia o que mudou e o caminho do ponteiro. Entre dois envios passa ao menos 0,12 s, ou mais quando o último foi grande (40 KB por segundo). */
 const marca=(c,ms=Math.max(16,(c.ue||0)+Math.max(120,Math.min(1e3,(c.tam||0)/40))-performance.now()))=>{c.t??=setTimeout(()=>grava(c),ms)};
 // shortcut: cada aba aberta deixa uma chave de uns 15 bytes no mapa. Se um dia pesar, liberar nas regras a exclusão das chaves com ~
 const EU='~'+uid(),meuNome=()=>nome(S?.jo||Object.values(lsRead()).find(x=>x?.jo)?.jo).slice(0,30);
 const alinha=c=>{const [x,y,z]=c.vista||[0,0,1],s=c.cam.style;s.transform=`translate(${x*z}px,${y*z}px) scale(${z})`;s.setProperty('--iz',1/z)};
 /** O ponteiro andou: guarda um ponto a cada 30 ms, para os outros verem o caminho e não só o destino. Sozinho no mapa, não envia nada. */
 function mexe(c,{x,y}){if(!c.gente.size)return;const n=performance.now();c.p0??=n;c.px=[Math.round(x),Math.round(y)];if(n-(c.pu||0)>30){c.pu=n;c.tr.push(...c.px)}marca(c)}
 /** Ponteiro de outro jogador: percorre os pontos recebidos no tempo em que foram feitos. Some ao sair do mapa ('') ou depois de 30 s sem andar.
  * Quem chega se anuncia sem pontos, e quem já estava responde uma vez. Assim cada um sabe se há alguém para ver o seu ponteiro. */
 function ponteiro(c,k,j){if(k==EU)return;let o,e=c.pts.get(k);try{o=JSON.parse(j)}catch(x){}const p=(Array.isArray(o?.p)?o.p:[]).slice(-80),P=[],fora=()=>{e.remove();c.pts.delete(k)};
  for(let a=0;a+1<p.length;a+=2)if(Number.isFinite(p[a])&&Number.isFinite(p[a+1]))P.push(p[a]+'px '+p[a+1]+'px');
  if(!o){c.gente.delete(k);return e&&fora()}
  if(!c.gente.has(k)){c.gente.add(k);c.oi=1;marca(c)}
  if(!P.length)return;
  const de=e&&getComputedStyle(e).translate;
  if(!e){e=document.createElement('div');e.className='mpp';e.innerHTML='<svg viewBox="0 0 12 16" aria-hidden=true><path d="M0 0v14l3.8-3.4H10z"/></svg><b></b>';e.style.setProperty('--h',[...k].reduce((a,x)=>(a*31+x.charCodeAt())%360,7)*137%360);c.pts.set(k,e);c.cam.append(e);alinha(c)}
  e.lastChild.textContent=nome(o.n)||'Jogador';e.style.translate=P.at(-1);
  e.an?.cancel();if(de&&!RM.matches)e.an=e.animate([de,...P].map(translate=>({translate})),Math.max(60,Math.min(1e3,+o.d||0))); // duas animações juntas no mesmo elemento tirariam as duas da placa de vídeo
  clearTimeout(e.sai);e.sai=setTimeout(fora,3e4)}
 const usadas=(c,e)=>{const f=c.api.getFiles();return Object.fromEntries(e.filter(x=>x.fileId&&f[x.fileId]).map(x=>[x.fileId,f[x.fileId]]))};
 /** Grava o que mudou: o desenho inteiro no navegador, ou só o ponteiro e os elementos mais novos que os do servidor, inclusive o que ainda está sendo desenhado.
  * fim 1: o mapa está fechando. 2: a página está fechando, e o navegador só aceita um envio sem resposta. */
 async function grava(c,fim){clearTimeout(c.t);c.t=c.t0=null;if(!c.api)return;
  if(c.k=='p'){const e=c.api.getSceneElements();const f=usadas(c,e);try{for(const a in f)if(!c.fs.has(a)){await put('f',c.i+'/'+a,f[a]);c.fs.add(a)}await put('c',c.i,{e,g:c.s?.viewBackgroundColor});await muda('p',c.i,{m:Date.now()});if(c==cur&&!c.t)est('Salvo neste navegador')}catch(x){est('Sem espaço neste navegador. Exporte o mapa')}return}
  // um envio por vez: dois fora de ordem deixariam a versão velha no servidor
  if(c.voo&&!fim){c.mais=1;return}
  const up={},ant=[],n=performance.now();
  if(c.mu){c.mu=0;const E=c.api.getSceneElementsIncludingDeleted(),f=c.api.getFiles(),em=[c.s?.newElement?.id,c.s?.multiElement?.id],
    poe=(e,j)=>{c.eco.add(up[e.id]=j);ant.push([e.id,c.srv.get(e.id)]);c.srv.set(e.id,[e.version,e.versionNonce])},lapide=e=>poe(e,JSON.stringify({id:e.id,version:e.version,versionNonce:e.versionNonce,isDeleted:true}));
   for(const e of E){const s=c.srv.get(e.id);if(s?e.version<s[0]||e.version==s[0]&&e.versionNonce>=s[1]:e.isDeleted||EX.isInvisiblySmallElement(e)||e.type=='text'&&!e.text)continue;
    if(e.isDeleted){lapide(e);continue}
    if(f[e.fileId]&&!c.fs.has(e.fileId)){sobe(c,f[e.fileId],e);continue} // a imagem vai antes do elemento que a usa
    if(em.includes(e.id))c.and.add(e.id);poe(e,js(e))}
   // desenho enviado pela metade e cancelado some da cena sem virar elemento apagado
   for(const i of c.and)if(!E.some(e=>e.id==i)){const s=c.srv.get(i);if(s)lapide({id:i,version:s[0]+1,versionNonce:1});c.and.delete(i)}else if(!em.includes(i))c.and.delete(i)}
  if(fim){up[EU]='';c.px=null;c.oi=c.mais=0}else if(c.oi||c.px){up[EU]=JSON.stringify({n:meuNome(),p:[...c.tr,...c.px||[]],d:Math.round(n-(c.p0??n))});c.tr=[];c.px=c.p0=null;c.oi=0}
  if(!Object.keys(up).length)return;
  const vai=()=>Fb.send('mapae/'+c.i,'PATCH',up);
  if(fim==2)return void(Fb.adeus('mapae/'+c.i,'PATCH',up)||vai().catch(()=>{}));
  c.ue=n;c.tam=Object.values(up).reduce((a,j)=>a+j.length,0);
  try{const antes=c.voo;await(c.voo=(async()=>{if(antes)await antes.catch(()=>{});await vai()})());
   if(ant.length&&Date.now()-(c.m||0)>6e4){c.m=Date.now();muda('c',c.i,{m:TS}).catch(()=>{})}
   if(c==cur)est('Ao vivo')}
  catch(x){ant.forEach(([i,s])=>{c.eco.delete(up[i]);s?c.srv.set(i,s):c.srv.delete(i)});est(/^4/.test(x.message)?'O servidor recusou a mudança':'Sem conexão. As mudanças vão quando ela voltar');if(c==cur&&ant.length){c.mu=1;marca(c,5e3)}}
  c.voo=null;if(c.mais&&c==cur){c.mais=0;grava(c)}}
 /** Envia uma imagem à parte, sem segurar o resto. O servidor recusa a que já tem, e aí basta o elemento. */
 async function sobe(c,f,e){const q=c.sb.get(f.id);if(q){q[e.id]=js(e);return}c.sb.set(f.id,{[e.id]:js(e)});est('Enviando imagem…');let ms=0;
  try{const j=JSON.stringify(await reduz(f));if(j.length>=4e6)ok('Imagem grande demais para o mapa comunitário. Os outros não vão vê-la');else await Fb.send('mapaf/'+c.i+'/'+f.id,'PUT',j);c.fs.add(f.id)}catch(x){if(/^4/.test(x.message))c.fs.add(f.id);else ms=5e3}
  const E=c.sb.get(f.id);c.sb.delete(f.id);if(c==cur){c.mu=1;marca(c,ms)}else Fb.send('mapae/'+c.i,'PATCH',E).catch(()=>{})} // saiu do mapa durante o envio: o elemento vai daqui
 /** Junta por 80 ms as mudanças que chegam, ou mais num mapa pesado: redesenhar toma no máximo 1/4 do tempo. Com a aba escondida, espera ela voltar. O eco do que saiu daqui é descartado sem ler. */
 function recebe(c,E){for(const [i,j] of E)c.eco.delete(j)||c.fila.set(i,j);if(c.fila.size&&!document.hidden)c.r??=setTimeout(()=>{c.r=null;if(c!=cur)return;const t=performance.now();aplica(c);requestAnimationFrame(()=>setTimeout(()=>c.da=performance.now()-t))},Math.max(80,Math.min(1e3,(c.da||0)*4)))}
 document.addEventListener('visibilitychange',()=>{if(cur?.fila?.size)recebe(cur,[])});
 /** Mudanças dos outros. Vence a versão maior de cada elemento e, no empate, o menor versionNonce, que é a regra do Excalidraw. */
 function aplica(c){if(!c.api)return recebe(c,[]);const E=[...c.fila];c.fila.clear();const loc=new Map(c.api.getSceneElementsIncludingDeleted().map(e=>[e.id,e])),R=[];let meu=0;
  for(const [i,j] of E){const o=le(i,j),l=loc.get(i);if(!o)continue;c.srv.set(i,[o.version,o.versionNonce]);
   if(l&&(l.version>o.version||l.version==o.version&&l.versionNonce<=o.versionNonce)){if(l.version!=o.version||l.versionNonce!=o.versionNonce)meu=1;continue}
   if(!o.isDeleted)R.push(o);else if(l)R.push({...l,isDeleted:true,version:o.version,versionNonce:o.versionNonce})}
  if(R.length){const S=c.api.getSceneElementsIncludingDeleted(),V=EX.restoreElements(R.filter(x=>!x.isDeleted).sort(porOrdem),null),Q=[...S,...V].map(e=>[e,e.version,e.versionNonce]),N=EX.reconcileElements(S,[...V,...R.filter(x=>x.isDeleted)],c.api.getAppState());
   c.api.updateScene({elements:N,captureUpdate:EX.CaptureUpdateAction.NEVER});
   // dois elementos com o mesmo index: o Excalidraw troca um deles e aumenta a versão. Devolvida, ela passaria por cima do que o autor ainda está digitando ou desenhando
   for(const [e,v,n] of Q)if(e.version!=v){e.version=v;e.versionNonce=n}
   if(R.some(x=>x.fileId))imagens(c)}
  if(meu){c.mu=1;marca(c)}}
 /** Busca as imagens que os elementos usam e ainda não estão aqui. */
 async function imagens(c){if(!c.api)return setTimeout(()=>c==cur&&imagens(c),100);const f=c.api.getFiles();for(const e of c.api.getSceneElements())if(e.fileId&&!f[e.fileId]&&!c.fs.has(e.fileId)){c.fs.add(e.fileId);const a=arq(await Fb.get('mapaf/'+c.i+'/'+e.fileId).catch(()=>null));a&&c==cur?c.api.addFiles([a]):c.fs.delete(e.fileId)}}
 /** Fecha o editor, gravando antes o que falta. */
 function sai(){seq++;const c=cur;if(!c)return;if(c.k=='c'||c.t)grava(c,1);cur=null;c.st?.close();c.root.unmount();host=null}
 const vai=v=>{vt(()=>{sai();F.mp=v;fsave();render();$('#m').scrollTo(0,0)},v?1:-1)};
 const avisa=e=>ok(/^4/.test(e.message)?'O servidor recusou. Confira as regras do Firebase':'Sem conexão com o servidor');
 /** Ações da aba. @returns {Promise<boolean>} se a ação era daqui */
 async function act(a,v,t,e){if(!/^mp[a-z]$/.test(a))return false;const d=dado(v);
  if(a=='mpo')vt(()=>{tab='m';render();$('#m').scrollTo(0,0)});
  if(a=='mpv')vai('');
  if(a=='mpa')vai(v);
  if(a=='mpc')$('#fi').click();
  if(a=='mpn'){const n=nome(await ask(v=='c'?'Nome do mapa comunitário':'Nome do mapa pessoal','','Criar'));if(n)try{vai(v+':'+await cria(v,n))}catch(x){avisa(x)}}
  if(a=='mpm'&&d.m){const m=$('#im');if(m.matches(':popover-open')&&m.dataset.v==v){m.hidePopover();return true}ib?.setAttribute('aria-expanded',false);m.dataset.v=v;
   m.innerHTML=`<button data-a=mpq data-v="${v}">Renomear</button>${FB?`<button data-a=mpk data-v="${v}">Copiar para ${d.k=='c'?'pessoais':'comunitários'}</button>`:''}<button data-a=mpe data-v="${v}">Exportar arquivo</button><hr><button data-a=mpx data-v="${v}" class=bad>Excluir</button>`;m.showPopover({source:t});ib=t;if(!e.detail)m.querySelector('button').focus()}
  try{
   if(a=='mpq'&&d.m){const n=nome(await ask('Novo nome',d.m.n,'Renomear'));if(n&&n!=d.m.n){await muda(d.k,d.i,{n});mostra()}}
   if(a=='mpk'&&d.m){const o=d.k=='c'?'p':'c';await cria(o,d.m.n,await conteudo(d.k,d.i));mostra();ok('Copiado para '+(o=='c'?'comunitários':'pessoais'))}
   if(a=='mpe'&&d.m){const c=await conteudo(d.k,d.i);baixa(JSON.stringify({type:'excalidraw',version:2,source:location.origin,elements:c.e,appState:{viewBackgroundColor:c.g||'#ffffff',gridModeEnabled:true},files:c.f}),d.m.n.replace(/[\\/:*?"<>|]+/g,' ')+'.excalidraw','application/json');ok('Mapa exportado')}
   if(a=='mpx'&&d.m&&await ask(`Mandar "${d.m.n}" para a lixeira?${d.k=='c'?' Ele some para todos os jogadores.':''} Dá para restaurar por 30 dias.`,null,'Excluir')){await muda(d.k,d.i,{x:agora(d.k)});mostra()}
   if(a=='mpr'&&d.m){await muda(d.k,d.i,{x:null});mostra()}
  }catch(x){avisa(x)}
  return true}
 /** Arquivo .excalidraw vira um mapa pessoal novo. */
 async function importa(o,n){try{const e=o.elements.filter(x=>x&&TIPOS.includes(x.type)&&!x.isDeleted),f=Object.fromEntries(Object.entries(o.files||{}).map(([i,x])=>[i,arq(JSON.stringify(x))]).filter(([,x])=>x));
   const i=await cria('p',n.replace(/\.\w+$/,''),{e,f,g:o.appState?.viewBackgroundColor});ok('Mapa carregado');tab=='m'?vai('p:'+i):0}catch(x){ok('Não foi possível guardar o mapa neste navegador')}}
 return {vista,depois,act,importa,desenha,le,js,grava:fecha=>cur&&(cur.t||fecha&&cur.k=='c')&&grava(cur,fecha&&2),desfaz:()=>host?.querySelector('[data-testid=button-undo],.undo-button-container button')?.click()}})();
