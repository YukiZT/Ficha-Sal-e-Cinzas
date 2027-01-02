// Grimório: magias memorizadas, grimório, rituais e falhas arcanas.
// Os textos das magias ficam em magias.js; os números da mesa, em dados.js.
const MAG=Object.fromEntries(MAGIAS.map(m=>[m.n,m]));
let gAba='mem',gAviso='',falhaDe='',cBusca='',cCirc=0;
const rit={magia:'',nome:'',c:1,cond:[],acima:'',aj:'',r:'',preco:''};
const temMagia=()=>p.classe==='Mago'||!!p.magia||p.grim.length>0;
const dadosDe=e=>e.custom?e:MAG[e.n]||{n:e.n,c:e.c||1,tipo:'',dur:'',alc:'',desc:''};
// Forma atual da magia: padrão ou efeito reverso
const formaDe=e=>{const m=dadosDe(e),r=!!(e.rev&&m.rev);return{m,rev:r,nome:r?m.rev.n:m.n,desc:r?m.rev.desc:m.desc}};
const md=s=>esc(s||'').split('\n').map(l=>{l=l.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>');return l.startsWith('- ')?'<li>'+l.slice(2)+'</li>':'<p>'+l+'</p>'}).join('').replace(/(<li>.*?<\/li>)+/g,'<ul>$&</ul>');
const circulos=()=>[1,2,3,4,5,6];
const hoje=()=>new Date().toLocaleDateString('pt-BR');
const chaveDesc=(modo,f)=>'m:'+modo+':'+f.nome;
const descAberta=()=>[...abertos].some(k=>k.startsWith('m:'));
function tags(f,extra=''){const m=f.m;return`<span class="tag">${esc(m.tipo||'Sem tipo')}</span>${f.rev?` <span class="tag">Reverso de ${esc(m.n)}</span>`:''}${p.fechadas.includes(m.n)?' <span class="tag fech">Fechada até o amanhecer</span>':''}${extra}`}
function descHTML(modo,f){const m=f.m,k=chaveDesc(modo,f);
 return`<details data-d="${esc(k)}" ${abertos.has(k)?'open':''}><summary><small>Descrição</small></summary><div class="desc"><p><small>Duração: ${esc(m.dur||'–')} · Alcance: ${esc(m.alc||'–')}</small></p>${md(f.desc)}</div></details>`}
const botaoDesc=()=>`<button data-g="descs">${descAberta()?'Ocultar descrições':'Mostrar descrições'}</button>`;
const porCirculo=(l,fn,vazio)=>circulos().map(c=>{const it=l.map((e,i)=>[e,i]).filter(([e])=>dadosDe(e).c===c);return it.length?fn(c,it):''}).join('')||vazio;

// --- Memorizadas no dia
function memHTML(x){
 const linha=circulos().filter(c=>p.classe!=='Mago'||x.v('Espaços '+c+'º')||p.mem.some(e=>dadosDe(e).c===c)).map(c=>{const l=p.mem.filter(e=>dadosDe(e).c===c),k='Espaços '+c+'º';
  return`<div><small>${c}º círculo</small><br><button class="mini" data-aj="${k}" aria-label="Alterar espaços do ${c}º círculo">${l.length}/${x.v(k)}${x.ast(k)}</button><br><small>${l.filter(e=>e.usada).length} usada(s)</small></div>`}).join('');
 return`<section><h2>Espaços: preparados / total</h2><div class="celulas">${linha||'<small>Sem espaços de magia neste nível.</small>'}</div>
 <div class="linha"><button data-g="descansar">Descansar</button>${botaoDesc()}</div>
 <small>Teste de Conjuração da magia preparada: 3d6, sucesso com resultado até ${ALVO_CONJURACAO} (sem o modificador de INT).</small></section>`
 +porCirculo(p.mem,(c,it)=>`<section><h2>${c}º círculo</h2>${it.map(([e,i])=>{const f=formaDe(e);
  return`<div class="magia ${e.usada?'usada':''}"><div class="m-l1"><div class="nome"><b>${esc(f.nome)}</b> ${tags(f,e.usada?' <span class="tag">Usada</span>':'')}</div><button data-g="usar" data-k="${i}" aria-pressed="${!!e.usada}">${e.usada?'Desfazer':'Usar'}</button></div>${descHTML('mem',f)}</div>`}).join('')}</section>`,
  '<section><p>Nenhuma magia memorizada hoje.</p><small>Abra “Grimório”, marque as magias do dia e toque em “Memorizar”.</small></section>')}

// --- Magias escritas no grimório
function grimHTML(x){
 const marc=circulos().map(c=>[c,p.grim.filter(e=>dadosDe(e).c===c).reduce((s,e)=>s+(e.q||0),0),x.v('Espaços '+c+'º')]).filter(([,q,t])=>q||t);
 const cheio=p.grim.length>CAP_GRIMORIO;
 return`<section><div class="linha"><button class="forte" data-g="memorizar">Memorizar</button><button data-g="desmarcar">Desmarcar todas</button><button data-g="descansar">Descansar</button></div>
 <p class="${p.prep?'aviso':''}"><small>${p.prep?'Preparação de hoje feita. “Descansar” libera uma nova preparação e os rituais.':'Marque as magias do dia e toque em “Memorizar”. As marcas continuam depois de memorizar.'}</small></p>
 <div>Marcadas: ${marc.map(([c,q,t])=>`<span class="${q>t?'aviso':''}">${c}º ${q}/${t}${q>t?' (acima dos espaços)':''}</span>`).join(' · ')||'sem espaços neste nível'}</div>
 <div class="${cheio?'aviso':''}">${p.grim.length} / ${CAP_GRIMORIO} feitiços no grimório${cheio?' (acima da capacidade)':''}</div>
 <div class="linha"><button class="forte" data-g="catalogo">+ Escrever magia</button>${botaoDesc()}<button data-g="rmtodas">Remover magias</button></div></section>`
 +porCirculo(p.grim,(c,it)=>`<section><h2>${c}º círculo</h2>${it.map(([e,i])=>{const f=formaDe(e),m=f.m,q=e.q||0;
  return`<div class="magia ${q?'marcada':''}"><div class="m-l1"><button class="marca" data-g="marca" data-k="${i}" aria-pressed="${q>0}" aria-label="Marcar ${esc(f.nome)} para memorizar">${q?'☑':'☐'}</button>
  <div class="nome"><b>${esc(f.nome)}</b> ${tags(f)}</div><button data-g="rm" data-k="${i}" aria-label="Remover ${esc(m.n)} do Grimório">✕</button></div>
  ${q||m.rev?`<div class="linha m-l2">${q?`<span class="vezes"><button data-g="menos" data-k="${i}" aria-label="Memorizar uma vez a menos">−</button><span>${q}×</span><button data-g="mais" data-k="${i}" aria-label="Memorizar uma vez a mais">+</button></span>`:''}
  ${m.rev?`<button data-g="rev" data-k="${i}" aria-pressed="${f.rev}">${f.rev?'Voltar para: '+esc(m.n):'Reverso: '+esc(m.rev.n)}</button>`:''}</div>`:''}${descHTML('grim',f)}</div>`}).join('')}</section>`,
  `<section><p>O grimório está vazio.</p><small>Toque em “+ Escrever magia”. Na criação, o Mago escolhe uma magia por espaço disponível.</small></section>`)}

// --- Rituais
function ritCalc(x){const e=p.grim.find(g=>g.n===rit.magia),c=e?dadosDe(e).c:Math.min(6,Math.max(1,Math.round(+rit.c)||1));
 const limite=Math.max(0,...circulos().filter(k=>x.v('Espaços '+k+'º')>0)),auto=Math.max(0,c-limite),acima=rit.acima===''?auto:Math.max(0,+rit.acima||0);
 const cond=+rit.aj||0,int=x.m[3],alvo=ALVO_CONJURACAO+int+cond-acima;
 const nome=e?formaDe(e).nome:rit.nome.trim(),turnos=TURNOS_RITUAL*c*(rit.cond.includes('Tempo dobrado')?2:1);
 return{c,auto,acima,cond,int,alvo,nome,turnos,conta:`${ALVO_CONJURACAO} + INT ${sinal(int)} + bônus das condições ${sinal(cond)} − acima do limite ${acima}`}}
function ritResultado(r){const v=+rit.r;if(!rit.r)return'Digite o resultado do 3d6.';if(!(v>=3&&v<=18))return'O 3d6 vai de 3 a 18.';return v<=r.alvo?`Sucesso: ${v} não passa do alvo ${r.alvo}.`:`Falha: ${v} passa do alvo ${r.alvo}.`}
function ritAtualiza(){const g=document.querySelector('.grim');if(!g||!g.querySelector('#ralvo'))return;
 g.querySelectorAll('[data-r]').forEach(t=>{const k=t.dataset.r;if(k==='cond')return;rit[k]=t.value});
 rit.cond=[...g.querySelectorAll('[data-r=cond]:checked')].map(t=>t.value);
 const r=ritCalc(calc());$('#ralvo').textContent=r.alvo;$('#rconta').textContent=r.conta;$('#rtempo').textContent=r.turnos;$('#rres').textContent=ritResultado(r);
 const a=g.querySelector('[data-r=acima]');if(a)a.placeholder=r.auto}
function ritHTML(x){const r=ritCalc(x),outra=rit.magia==='*';
 return`<section><h2>Assistente de ritual</h2>
 <label>Magia<select data-r="magia" aria-label="Magia do ritual"><option value="">Escolha a magia</option>${p.grim.map(e=>{const f=formaDe(e),fe=p.fechadas.includes(e.n);return`<option value="${esc(e.n)}" ${rit.magia===e.n?'selected':''} ${fe?'disabled':''}>${esc(f.nome)} (${f.m.c}º)${fe?', fechada até o amanhecer':''}</option>`}).join('')}<option value="*" ${outra?'selected':''}>Outra (pergaminho ou tomo)</option></select></label>
 ${outra?`<label>Nome da magia<input data-r="nome" value="${esc(rit.nome)}"></label>`:''}
 <label>Círculo${outra?`<input data-r="c" type="number" inputmode="numeric" min="1" max="6" value="${esc(rit.c)}">`:`<span class="num">${rit.magia?r.c+'º':'–'}</span>`}</label>
 <fieldset><legend>Condições presentes (o Mestre decide o bônus)</legend>${CONDICOES.map(c=>`<label class="marcar"><input type="checkbox" data-r="cond" value="${esc(c)}" ${rit.cond.includes(c)?'checked':''}> ${esc(c)}</label>`).join('')}</fieldset>
 <div class="cab"><label>Círculos acima do limite<input data-r="acima" type="number" inputmode="numeric" min="0" placeholder="${r.auto}" value="${esc(rit.acima)}"></label><label>Bônus das condições<input data-r="aj" type="number" inputmode="numeric" placeholder="0" value="${esc(rit.aj)}"></label></div>
 <div class="ralvo"><small>Alvo calculado</small><span class="num" id="ralvo">${r.alvo}</span><small id="rconta">${r.conta}</small><small>Tempo do ritual: <span id="rtempo">${r.turnos}</span> turnos</small></div>
 <div class="cab"><label>Resultado do 3d6<input data-r="r" type="number" inputmode="numeric" min="3" max="18" value="${esc(rit.r)}"></label><label>Preço negociado<input data-r="preco" value="${esc(rit.preco)}"></label></div>
 <p id="rres" role="status">${ritResultado(r)}</p>
 <button class="forte largo" data-g="ritual">Registrar ritual</button>
 <small>Sucesso com 3d6 igual ou abaixo do alvo. Depois de tentada, a magia fica fechada até a manhã seguinte; o pergaminho é consumido mesmo na falha.</small></section>
 <section><h2>Histórico de rituais</h2>${p.rituais.map((h,i)=>`<div class="item"><div><div class="nome"><b>${esc(h.n)}</b> (${+h.c}º) <span class="tag">${h.ok?'Sucesso':'Falha'}</span><br><small>${esc(h.q)} · alvo ${+h.alvo}, 3d6 = ${+h.r}${h.cond.length?' · '+h.cond.map(esc).join(', '):''}${h.preco?' · Preço: '+esc(h.preco):''}</small>
 ${h.ok?'':`<br><button data-g="irfalha" data-k="${i}">Registrar Falha Arcana</button>`}</div><button data-g="rmrit" data-k="${i}" aria-label="Apagar ritual de ${esc(h.n)}">✕</button></div></div>`).reverse().join('')||'<small>Nenhum ritual registrado.</small>'}
 ${p.fechadas.length?`<p><small>Fechadas até o amanhecer: ${p.fechadas.map(esc).join(', ')}. “Descansar” reabre.</small></p><button data-g="descansar">Descansar</button>`:''}</section>`}

// --- Falhas Arcanas e marcas
function falhasHTML(){const marcas=p.falhas.filter(f=>f.marca);
 return`<section><h2>Registrar Falha Arcana</h2><label>Magia<input id="fm" value="${esc(falhaDe)}"></label><label>O que aconteceu<textarea id="fe" rows="3"></textarea></label>
 <label>Marca gerada (se houver)<input id="fx"></label><label class="marcar"><input type="checkbox" id="fp" checked> Marca permanente</label><button class="forte largo" data-g="falha">Registrar falha</button></section>
 <section><h2>Marcas</h2>${marcas.map(f=>`<div class="item"><div><div class="nome"><b>${esc(f.marca)}</b> <span class="tag">${f.perm?'Permanente':'Temporária'}</span><br><small>${esc(f.n||'Magia não informada')} · ${esc(f.q)}</small></div></div></div>`).join('')||'<small>Nenhuma marca.</small>'}</section>
 <section><h2>Histórico de falhas</h2>${p.falhas.map((f,i)=>`<div class="item"><div><div class="nome"><b>${esc(f.n||'Magia não informada')}</b><br><small>${esc(f.q)}</small>${f.efeito?`<br>${esc(f.efeito)}`:''}${f.marca?`<br><small>Marca: ${esc(f.marca)}</small>`:''}</div><button data-g="rmfalha" data-k="${i}" aria-label="Apagar falha">✕</button></div></div>`).reverse().join('')||'<small>Nenhuma falha registrada.</small>'}</section>`}

function grimorioHTML(x){
 return`<div class="subabas" role="tablist">${[['mem','Memorizadas'],['grim','Grimório'],['rit','Rituais'],['falhas','Falhas']].map(([k,t])=>`<button role="tab" data-g="aba" data-k="${k}" aria-selected="${k===gAba}" class="${k===gAba?'forte':''}">${t}</button>`).join('')}</div>
 <p class="aviso" role="status">${esc(gAviso)}</p>${gAba==='mem'?memHTML(x):gAba==='grim'?grimHTML(x):gAba==='rit'?ritHTML(x):falhasHTML()}`}

function memorizar(x){const marc=p.grim.filter(e=>e.q>0);
 if(p.prep)return'A preparação de hoje já foi feita. “Descansar” libera uma nova.';
 if(!marc.length)return'Marque ao menos uma magia antes de memorizar.';
 for(const c of circulos()){const q=marc.filter(e=>dadosDe(e).c===c).reduce((s,e)=>s+e.q,0),t=x.v('Espaços '+c+'º');if(q>t)return`${c}º círculo: ${q} marcada(s) para ${t} espaço(s). Desmarque ${q-t}.`}
 p.mem=marc.flatMap(e=>Array.from({length:e.q},()=>{const m={...e,rev:formaDe(e).rev,usada:false};delete m.q;return m}));p.prep=true;gAba='mem';
 return`${p.mem.length} magia(s) memorizada(s) para hoje.`}

async function grimClique(b){const{g,k}=b.dataset,e=p.grim[k];gAviso='';
 if(g==='aba'){gAba=k;return tela()}
 if(g==='catalogo')return abreCatalogo();
 if(g==='descs'){if(descAberta())[...abertos].forEach(c=>c.startsWith('m:')&&abertos.delete(c));else(gAba==='mem'?p.mem:p.grim).forEach(m=>abertos.add(chaveDesc(gAba,formaDe(m))));return tela()}
 if(g==='marca')e.q=e.q?0:1;
 if(g==='mais')e.q++;
 if(g==='menos')e.q=Math.max(0,e.q-1);
 if(g==='rev')e.rev=!e.rev;
 if(g==='rm'){if(!await ask('Remover '+e.n+' do Grimório?',null,'Remover'))return;p.grim.splice(k,1)}
 if(g==='rmtodas'){if(!p.grim.length||!await ask('Remover TODAS as magias do Grimório?',null,'Remover todas'))return;p.grim=[];gAviso='Grimório esvaziado.'}
 if(g==='desmarcar')p.grim.forEach(m=>m.q=0);
 if(g==='memorizar')gAviso=memorizar(calc());
 if(g==='descansar'){if(!await ask('Descansar? As magias memorizadas de hoje são liberadas e os rituais reabrem.',null,'Descansar'))return;p.mem=[];p.prep=false;p.fechadas=[];gAviso='Descansou. Preparação e rituais liberados. As marcas do Grimório continuam: toque em “Memorizar”.'}
 if(g==='usar')p.mem[k].usada=!p.mem[k].usada;
 if(g==='ritual'){ritAtualiza();const r=ritCalc(calc()),v=+rit.r;
  if(!r.nome){gAviso='Escolha a magia do ritual.';return tela()}
  if(!(v>=3&&v<=18)){gAviso='Digite o resultado do 3d6 (3 a 18).';return tela()}
  const ok=v<=r.alvo;p.rituais.push({q:hoje(),n:r.nome,c:r.c,cond:[...rit.cond],alvo:r.alvo,r:v,ok,preco:rit.preco.trim()});
  const base=rit.magia==='*'?r.nome:rit.magia;if(!p.fechadas.includes(base))p.fechadas.push(base);
  Object.assign(rit,{magia:'',nome:'',c:1,cond:[],acima:'',aj:'',r:'',preco:''});
  gAviso=(ok?'Ritual bem-sucedido. ':'Ritual falhou. ')+r.nome+' fica fechada até a manhã seguinte.'}
 if(g==='rmrit'){if(!await ask('Apagar este ritual do histórico?',null,'Apagar'))return;p.rituais.splice(k,1)}
 if(g==='irfalha'){falhaDe=p.rituais[k].n;gAba='falhas';return tela()}
 if(g==='falha'){const n=$('#fm').value.trim(),efeito=$('#fe').value.trim(),marca=$('#fx').value.trim();
  if(!n&&!efeito&&!marca){gAviso='Descreva a falha antes de registrar.';return tela()}
  p.falhas.push({q:hoje(),n,efeito,marca,perm:$('#fp').checked});falhaDe='';gAviso='Falha Arcana registrada.'}
 if(g==='rmfalha'){if(!await ask('Apagar esta falha?',null,'Apagar'))return;p.falhas.splice(k,1)}
 salvar()}
function grimMuda(t){
 if(t.dataset.g==='temmagia'){p.magia=t.checked;return salvar()}
 if(t.dataset.r){ritAtualiza();if(t.dataset.r==='magia'){rit.acima='';tela()}}}

// --- Lista de magias para escrever no grimório
const C=document.createElement('dialog');C.id='catalogo';C.setAttribute('aria-label','Lista de magias');document.body.append(C);
function catLista(){const l=MAGIAS.filter(m=>(!cCirc||m.c===cCirc)&&m.n.toLowerCase().includes(cBusca.toLowerCase()));
 C.querySelector('#ccont').textContent=`${p.grim.length} / ${CAP_GRIMORIO} no grimório`;
 C.querySelector('#clista').innerHTML=l.map((m,i)=>{const tem=p.grim.some(e=>e.n===m.n);
  return(!i||l[i-1].c!==m.c?`<h2>${m.c}º círculo</h2>`:'')+`<div class="magia"><div class="m-l1"><div class="nome"><b>${esc(m.n)}</b> <span class="tag">${esc(m.tipo)}</span>${m.rev?' <span class="tag">Tem reverso</span>':''}</div><button data-c="add" data-n="${esc(m.n)}" aria-pressed="${tem}" class="${tem?'forte':''}">${tem?'✓ Remover':'Escrever'}</button></div>
  <details><summary><small>Descrição</small></summary><div class="desc"><p><small>Duração: ${esc(m.dur||'–')} · Alcance: ${esc(m.alc||'–')}</small></p>${md(m.desc)}${m.rev?`<p><b>Reverso: ${esc(m.rev.n)}</b></p>${md(m.rev.desc)}`:''}</div></details></div>`}).join('')||'<p>Nada por aqui.</p>'}
function abreCatalogo(){cBusca='';cCirc=0;
 C.innerHTML=`<div class="m-topo"><h1>Escrever no grimório</h1><button data-c="fechar" aria-label="Fechar">✕</button></div>
 <div class="m-topo"><input id="cbusca" placeholder="Buscar magia" aria-label="Buscar magia"><small id="ccont"></small></div>
 <div class="chips">${[0,...circulos()].map(c=>`<button data-c="circ" data-n="${c}" class="${c===cCirc?'forte':''}">${c?c+'º':'Todos'}</button>`).join('')}</div>
 <div id="clista"></div>
 <details class="m-topo" style="display:block"><summary>Magia fora da lista</summary><div class="cab"><label>Nome<input id="xn"></label><label>Círculo<input id="xc" type="number" inputmode="numeric" min="1" max="6" value="1"></label>
 <label>Tipo<input id="xt" value="Formulaica"></label><label>Duração<input id="xd"></label><label>Alcance<input id="xa"></label></div><label>Descrição<textarea id="xdesc" rows="3"></textarea></label><p class="aviso" id="xerro" role="alert"></p><button data-c="nova">Adicionar ao grimório</button></details>
 <div class="m-pe"><button class="forte" data-c="fechar">Concluir</button></div>`;
 catLista();C.showModal()}
C.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{c,n}=b.dataset;
 if(c==='fechar')return C.close();
 if(c==='circ'){cCirc=+n;C.querySelectorAll('[data-c=circ]').forEach(x=>x.classList.toggle('forte',x===b));return catLista()}
 if(c==='add'){const k=p.grim.findIndex(x=>x.n===n),tem=k<0;tem?p.grim.push({n,q:0}):p.grim.splice(k,1);p.em=Date.now();gravar(lista);
  b.textContent=tem?'✓ Remover':'Escrever';b.setAttribute('aria-pressed',tem);b.classList.toggle('forte',tem);C.querySelector('#ccont').textContent=`${p.grim.length} / ${CAP_GRIMORIO} no grimório`;return}
 if(c==='nova'){const q=s=>C.querySelector(s).value.trim(),nome=q('#xn'),erro=C.querySelector('#xerro');
  if(!nome)return erro.textContent='Dê um nome à magia.';if(MAG[nome]||p.grim.some(m=>m.n===nome))return erro.textContent='Já existe uma magia com esse nome.';
  p.grim.push({n:nome,c:Math.min(6,Math.max(1,Math.round(+q('#xc'))||1)),tipo:q('#xt'),dur:q('#xd'),alc:q('#xa'),desc:q('#xdesc'),custom:1,q:0});p.em=Date.now();gravar(lista);
  erro.textContent='';['#xn','#xd','#xa','#xdesc'].forEach(s=>C.querySelector(s).value='');C.querySelector('#ccont').textContent=`${nome} adicionada. ${p.grim.length} / ${CAP_GRIMORIO} no grimório`}};
C.oninput=e=>{if(e.target.id==='cbusca'){cBusca=e.target.value;catLista()}};
C.onclose=()=>{gAba='grim';tela()};
