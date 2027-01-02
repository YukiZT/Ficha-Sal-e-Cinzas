let lista=ler(),pasta='',f={q:'',estado:[],classe:[],ordem:'recente'},painel=false,pastas=[];
try{pastas=JSON.parse(localStorage.getItem('salcinzas_pastas'))||[]}catch{}
const todasPastas=()=>[...new Set([...pastas,...lista.map(p=>p.pasta).filter(Boolean)])];
const salvaPastas=()=>{try{localStorage.setItem('salcinzas_pastas',JSON.stringify(pastas))}catch{}};
const op=(v,t,sel)=>`<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`;
function cartoes(){const em=p=>p.em||+p.id||0;
 const l=lista.filter(p=>(!pasta||p.pasta===pasta)&&(!f.estado.length||f.estado.includes(p.morto?'Mortos':'Vivos'))&&(!f.classe.length||f.classe.includes(p.classe))&&p.nome.toLowerCase().includes(f.q.toLowerCase()))
 .sort((a,b)=>f.ordem==='nome'?a.nome.localeCompare(b.nome):f.ordem==='nivel'?nivel(b)-nivel(a):em(b)-em(a));
 $('#cartoes').innerHTML=l.map(p=>`<section class="${p.morto?'morto':''}"><h2>${esc(p.nome)}</h2><p>${[p.classe,'Nível '+nivel(p),p.jogador||'Sem jogador',p.campanha,p.morto?'☠ Morto':''].filter(Boolean).map(esc).join(' • ')}</p>
 <div class="linha"><a class="btn forte" href="ficha.html?id=${esc(p.id)}">Abrir</a>${['dup:Duplicar','exp:Exportar','del:Apagar'].map(s=>{const[a,t]=s.split(':');return`<button data-a="${a}" data-id="${esc(p.id)}">${t}</button>`}).join('')}<select data-pasta="${esc(p.id)}" aria-label="Pasta">${op('','Sem pasta',p.pasta||'')}${todasPastas().map(n=>op(n,n,p.pasta)).join('')}</select></div></section>`).join('')||'<p>Ninguém por aqui.</p>'}
function tela(){$('#app').innerHTML=`<div class="linha"><a class="btn forte" href="criar.html">Novo personagem</a><button data-a="expt">Exportar todas</button><label class="btn">Importar<input type="file" id="arq" accept=".json" hidden></label></div>
 <div class="linha pastas">${['',...todasPastas()].map(n=>`<button data-a="ver" data-id="${esc(n)}" class="${n===pasta?'forte':''}">${n?'🗀 '+esc(n):'Todos'}</button>`).join('')}<button data-a="nova">+ Pasta</button>${pasta?'<button data-a="rmp">Apagar pasta</button>':''}</div>
 <div class="linha"><input id="q" placeholder="Buscar nome" value="${esc(f.q)}" aria-label="Buscar nome"><button data-a="filtrar" aria-expanded="${painel}">Filtrar${f.estado.length+f.classe.length?` (${f.estado.length+f.classe.length})`:''} ▾</button></div>
 ${painel?`<section class="filtros">${[['estado','Situação',['Vivos','Mortos']],['classe','Classe',Object.keys(CLASSES)]].map(([k,t,l])=>`<fieldset><legend>${t}</legend>${l.map(v=>`<label><input type="checkbox" data-f="${k}" value="${v}" ${f[k].includes(v)?'checked':''}> ${v}</label>`).join('')}</fieldset>`).join('')}<fieldset><legend>Ordenar por</legend>${[['recente','Modificação'],['nome','Nome'],['nivel','Nível']].map(([v,t])=>`<label><input type="radio" name="o" data-f="ordem" value="${v}" ${f.ordem===v?'checked':''}> ${t}</label>`).join('')}</fieldset><button data-a="limpar">Limpar filtros</button></section>`:''}<div id="cartoes"></div><p><small>As fichas ficam só neste navegador. Exporte uma cópia de vez em quando.</small></p>
 <footer class="cred"><p><small>Versão 1.0</small></p><p>Anotações, mapas, rolagem de dados e atributos guardados até a criação foram adaptados da Ficha Caves &amp; Hexes, <b>idealizada e desenvolvida por Thomas Elmer</b>.</p>
 <p><small>Código sob <a href="LICENSE">AGPL-3.0</a>. <a href="https://github.com/YukiZT/Ficha-Sal-e-Cinzas">Código-fonte deste site</a>. Editor de mapas: Excalidraw e React (MIT).</small></p></footer>`;cartoes();
 $('#arq').onchange=async e=>{try{const n=JSON.parse(await e.target.files[0].text());if(!Array.isArray(n)||!n.every(p=>p.id&&CLASSES[p.classe]&&p.atr&&Array.isArray(p.itens)))throw 0;
  const m=new Map(lista.map(p=>[p.id,p]));n.forEach(p=>m.set(p.id,p));lista=[...m.values()];gravar(lista);tela()}catch{ask('Arquivo inválido.',null,'OK')}}}
function baixa(d,n){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));l.download=n+'.json';l.click()}
$('#app').onclick=async e=>{const{a,id}=e.target.dataset;if(!a)return;const p=lista.find(x=>x.id===id);
 if(a==='expt')return baixa(lista,'fichas-sal-e-cinzas');if(a==='exp')return baixa([p],p.nome);
 if(a==='filtrar')painel=!painel;if(a==='limpar'){f.estado=[];f.classe=[];f.ordem='recente'}
 if(a==='ver')pasta=id;
 if(a==='nova'){const n=(await ask('Nome da nova pasta','','Criar'))?.trim();if(!n)return;pastas=[...todasPastas(),n];salvaPastas()}
 if(a==='rmp'){if(!await ask('Apagar a pasta? Os personagens continuam.',null,'Apagar'))return;pastas=todasPastas().filter(n=>n!==pasta);lista.forEach(x=>{if(x.pasta===pasta)delete x.pasta});pasta='';salvaPastas();gravar(lista)}
 if(a==='dup'){lista.push({...structuredClone(p),id:String(Date.now()),em:Date.now(),nome:p.nome+' (cópia)'});gravar(lista)}
 if(a==='del'){if(!await ask('Apagar '+p.nome+' de vez?',null,'Apagar'))return;lista=lista.filter(x=>x!==p);gravar(lista)}
 tela()};
$('#app').onchange=e=>{const d=e.target.dataset;if(d.f){const{value:v,checked:c}=e.target;if(d.f==='ordem'){f.ordem=v;cartoes()}else{f[d.f]=c?[...f[d.f],v]:f[d.f].filter(x=>x!==v);tela()}}else if(d.pasta){lista.find(x=>x.id===d.pasta).pasta=e.target.value;gravar(lista);tela()}};
$('#app').oninput=e=>{if(e.target.id==='q'){f.q=e.target.value;cartoes()}};
tela();
