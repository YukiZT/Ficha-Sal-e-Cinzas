const lista=ler(),p=lista.find(x=>x.id===new URLSearchParams(location.search).get('id'));
const CAT=Object.fromEntries(LOJA.map(i=>[i.n,i]));
const FIXOS={corpo:'Corpo',mochila:'Mochila',montaria:'Montaria',guardado:'Guardado'};
const MOEDAS=['po','pp','pe','pl','pc'];
const abertos=new Set(),fechados=new Set();
let aviso='',xpAberto=false;
const info=i=>({...i,...CAT[i.n]});
const soltos=l=>l==='mão'?'corpo':l;
const carregado=(l,v=0)=>{l=soltos(l);if(l==='montaria'||l==='guardado')return false;if(FIXOS[l])return true;const x=p.locais.find(c=>c.k===l);if(x)return x.comigo;const c=v<3&&p.itens.find(i=>i.n===l);return c?carregado(c.local,v+1):true};
function locais(){const c={};p.itens.filter(i=>info(i).cap&&i.n!=='Mochila'&&i.q>0).forEach(i=>c[i.n]=(c[i.n]||0)+info(i).cap*i.q);
 return[...Object.entries(FIXOS).map(([k,nome])=>({k,nome,cap:k==='mochila'?400:0})),...Object.entries(c).map(([k,cap])=>({k,nome:k,cap})),...p.locais]}
const onde=l=>locais().some(x=>x.k===soltos(l))?soltos(l):'corpo';
const saldo=(l,m)=>+p.bolsos[l]?.[m]||0;
const muda=(l,m,v)=>{(p.bolsos[l]??={})[m]=saldo(l,m)+v};
const texto=l=>MOEDAS.filter(m=>saldo(l,m)).map(m=>saldo(l,m)+' '+m).join(', ')||'0 po';
function calc(){
 const n=nivel(p),c=CLASSES[p.classe],m=p.atr.map(mod),tem=p.itens.filter(i=>i.q>0);
 const vest=tem.filter(i=>soltos(i.local)==='corpo').map(info);
 const base=Math.max(10,...vest.map(i=>i.ca||0)),es=vest.some(i=>i.a==='escudo')?1:0;
 let peso=Object.keys(p.bolsos).filter(l=>carregado(l)).reduce((s,l)=>s+MOEDAS.reduce((t,k)=>t+saldo(l,k),0),0);const eq={};
 tem.filter(i=>carregado(i.local)).map(info).forEach(i=>{if(i.eq){const e=eq[i.n]??={q:0,p:i.p};e.q+=i.q}else peso+=i.p*i.q});
 const g=Object.values(eq);if(g.length)peso+=80+g.reduce((s,e)=>s+(e.q-1)*e.p,0);
 const f=CARGA.find(l=>peso<=l[0])||CARGA[4];
 const auto={CA:base+es+m[2],CaC:c.atq[n-1]+m[0],Dist:c.atq[n-1]+m[1],'DV máx':c.dv[n-1]};
 const contas={CA:`armadura ${base} + escudo ${es} + CON ${sinal(m[2])}`,CaC:`classe ${c.atq[n-1]} + FOR ${sinal(m[0])}`,Dist:`classe ${c.atq[n-1]} + DES ${sinal(m[1])}`,'DV máx':'classe e nível'};
 c.salv[n-1].split(' ').forEach((s,i)=>{auto[SALV[i]]=+s;contas[SALV[i]]='classe e nível'});
 (p.classe==='Mago'?ESPACOS[n-1].split('/'):[]).concat(0,0,0,0,0,0).slice(0,6).forEach((v,i)=>{auto['Espaços '+(i+1)+'º']=+v;contas['Espaços '+(i+1)+'º']='classe e nível'});
 return{n,c,m,peso,f:f.slice(1),lim:Math.min(f[0],1600),auto,contas,v:k=>p.aj[k]??auto[k],ast:k=>k in p.aj?'*':''};
}
// limite, exploração, encontro, milhas/dia, h/hex, chance
const CARGA=[[400,120,40,24,'2','1:12'],[600,90,30,18,'2,5','1:10'],[800,60,20,12,'4','1:8'],[1600,30,10,6,'8','1:6'],[1e9,0,0,0,'narrativo','1:4']];
const restam=o=>Math.max(0,(info(o).u||0)*o.q-(o.g||0));
const pilhas=n=>p.itens.filter(o=>o.n===n&&o.q>0&&carregado(o.local));
const totalDe=n=>pilhas(n).reduce((s,o)=>s+restam(o),0);
// Munição mostra só o número (gasta-se pela arma). Os demais: uma linha de marcadores por unidade.
function bolas(i,j){const u=i.u||0,t=u*i.q,r=Math.max(0,t-(i.g||0));if(!t)return'';
 if(i.cat==='Munição')return`<p class="restam">Restam <b>${r}</b> de ${t}</p>`;
 const outras=pilhas(i.n),geral=outras.length>1?` · ${totalDe(i.n)} ao todo com você`:'';
 return`<div class="lotes">${Array.from({length:i.q},(_,l)=>`<div class="lote">${i.q>1?`<span class="n">${l+1}</span>`:''}<div class="bolas">${Array.from({length:u},(_,c)=>{const k=l*u+c;return`<button class="bola" data-a="uso" data-j="${j}" data-k="${k}" aria-label="Deixar ${k+1} usos" aria-pressed="${k<r}">${k<r?'●':'○'}</button>`}).join('')}</div></div>`).join('')}${i.q>1||geral?`<p class="restam">Restam <b>${r}</b> de ${t}${geral}</p>`:''}</div>`}
let trocando=null;
const municaoDe=(o,nome)=>{const pode=MUNICAO[nome]||[],tem=pode.filter(n=>pilhas(n).length);
 return{pode,tem,atual:tem.includes(o.mun)?o.mun:tem.find(n=>totalDe(n)>0)||tem[0]}};
function municaoHTML(o,j,i){const{pode,tem,atual}=municaoDe(o,i.n);if(!pode.length)return'';
 if(!atual)return`<p class="mun aviso">Sem munição. Compre ${pode.map(esc).join(' ou ')} no Mercado.</p>`;
 const t=totalDe(atual),gastou=pilhas(atual).some(x=>x.g>0);
 return`<div class="mun"><span>${esc(atual)}: <b class="num">${t}</b></span><button data-a="atira" data-j="${j}" ${t?'':'disabled'} aria-label="Gastar 1 de ${esc(atual)}">−1</button><button data-a="recolhe" data-j="${j}" ${gastou?'':'disabled'} aria-label="Devolver 1 de ${esc(atual)}">+1</button></div>
 ${tem.length>1?`<button class="mini" data-a="trocamun" data-j="${j}" aria-expanded="${trocando===+j}">Trocar Munição</button>${trocando===+j?`<div class="lista-mun">${tem.map(n=>`<button data-a="usamun" data-j="${j}" data-k="${esc(n)}" aria-pressed="${n===atual}">${n===atual?'✓ ':''}${esc(n)} (${totalDe(n)})</button>`).join('')}</div>`:''}`:''}`}
const det=(k,sum,corpo)=>`<details data-d="${esc(k)}" ${abertos.has(k)?'open':''}><summary>${sum}</summary>${corpo}</details>`;
const op=(v,t,s)=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(t)}</option>`;
const tabela=(cab,l)=>`<div class="rola"><table><tr>${cab.map(c=>'<th>'+c).join('')}</tr>${l.map(r=>'<tr>'+r.map(c=>'<td>'+c).join('')+'</tr>').join('')}</table></div>`;
const card=(t,c)=>`<section><h2>${t}</h2>${c}</section>`;
const COR={Armas:'#b3361f',Armaduras:'#2f5d8a',Exploração:'#3f7d43',Consumíveis:'#3f7d43',Munição:'#c46a1a',Contêineres:'#8a6d2f'};
function itemHTML(o,j){const i=info(o),ls=locais().filter(l=>!i.cap||i.n==='Mochila'||FIXOS[l.k]||p.locais.includes(l));
 const total=i.eq?(o.q>1?(o.q-1)*i.p:'nas 80'):(+i.p||0)*o.q;
 return`<div class="item" data-j="${j}"><div><span class="alca" aria-label="Arrastar">⠿</span><i class="ponto" style="background:${COR[i.cat]||'#777'}"></i>
 <div class="nome">${det('i'+i.n+o.local,`${esc(i.n)} <span class="tag">${esc(i.cat||'Outro')}</span>`,`<small>Peso ${+i.p||0} cada. ${esc(i.desc||'')}</small><div class="linha"><button data-a="sobe" data-j="${j}" aria-label="Subir">▲</button><button data-a="desce" data-j="${j}" aria-label="Descer">▼</button><button data-a="tirar" data-j="${j}">Remover</button></div><select data-local="${j}" aria-label="Local">${ls.map(l=>op(l.k,l.nome,onde(o.local))).join('')}</select>`)}</div>
 <button data-a="menos" data-j="${j}" aria-label="Menos um">−</button><input data-q="${j}" type="number" value="${+i.q}" aria-label="Quantidade"><button data-a="mais" data-j="${j}" aria-label="Mais um">+</button><small class="total">${total}</small></div>${bolas(i,j)}</div>`}
function carga(x){const{f,peso}=x;return`<div><span class="num">${peso}</span> moedas, faixa ${peso>1600?'acima de 1600':'até '+x.lim}</div><div class="barra"><i style="width:${Math.min(100,peso/16)}%"></i></div><div class="marcas">${[400,600,800,1600].map(v=>`<span style="left:${v/16}%">${v}</span>`).join('')}</div>
 <div class="celulas">${[['Exploração',f[0]+"'"],['Combate',f[1]+"'"],['Viagem',f[2]+' mi/dia'],['Ritmo',f[3]+' h/hex'],['Encontro',f[4]]].map(([a,b])=>`<div><small>${a}</small><br>${b}</div>`).join('')}</div>`}
// Efeito resumido de cada atributo
function efeito(k,v){const n=v<=3?0:v<=5?1:v<=8?2:v<=12?3:v<=15?4:v<=17?5:6;
 return[`CaC, portas ${[1,1,1,2,3,4,5][n]}:6`,'ataque à distância','soma na CA','magia e idiomas','contra feitiços',`reação; ${n+1} capangas, lealdade ${n+4}`][k]}
function contHTML(l){const it=p.itens.map((o,j)=>[o,j]).filter(([o])=>onde(o.local)===l.k);
 const uso=it.reduce((s,[o])=>s+(+info(o).p||0)*o.q,0)+MOEDAS.reduce((s,m)=>s+saldo(l.k,m),0),mais=l.cap&&uso>l.cap;
 return`<section class="cont" data-loc="${esc(l.k)}"><details data-c="${esc(l.k)}" ${fechados.has(l.k)?'':'open'}><summary><b>${esc(l.nome)}</b> <small class="${mais?'aviso':''}">${uso}${l.cap?' / '+l.cap:''} mo${mais?`, excede em ${uso-l.cap}`:''}</small></summary>
 ${l.cap?`<div class="barra"><i style="width:${Math.min(100,uso/l.cap*100)}%"></i></div>`:''}${l.desc?`<p><small>${esc(l.desc)}</small></p>`:''}<small>Moedas: ${texto(l.k)}</small>${it.map(([o,j])=>itemHTML(o,j)).join('')||'<p><small>Vazio.</small></p>'}
 ${l.id?`<button data-a="rmloc" data-k="${esc(l.k)}">Apagar contêiner</button>`:''}</details></section>`}
const armas=x=>p.itens.map((o,j)=>({i:info(o),o,j})).filter(({i})=>i.d&&i.q>0&&carregado(i.local)).map(({i,o,j})=>{
 const b=[i.t!=='d'?'CaC '+sinal(x.v('CaC')):'',i.t?.includes('d')?'Dist '+sinal(x.v('Dist')):''].filter(Boolean).join(' / ');
 return`<div class="item"><div><span class="nome">${esc(i.n)}</span><span>${b}</span><b>${esc(String(i.d).split(',')[0])}</b></div>${i.fogo?`<select data-estado="${j}" aria-label="Estado">${['Carregada','Descarregada','Falhou','Danificada'].map(e=>op(e,e,o.estado)).join('')}</select>`:''}${municaoHTML(o,j,i)}${i.desc?det('f'+i.n,'<small>detalhes</small>',esc(i.desc)):''}</div>`}).join('')||'<small>Nenhuma arma.</small>';
function referencia(x){const{c,n}=x,thac=19-c.atq[n-1],cas=[10,11,12,13,14,15,16,17,18,19];
 const col=c.col||[];
 return card(p.classe,`${c.extra?`<p class="agora"><b>No nível ${n}:</b> ${c.extra(n)}</p>`:''}<dl class="info">${c.info.map(([t,d])=>`<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl><label>Idiomas<input data-campo="idiomas" value="${esc(p.idiomas)}"></label>
 ${p.classe==='Mago'?'':`<label class="marcar"><input type="checkbox" data-g="temmagia" ${p.magia?'checked':''}> Tem acesso a magia (mostra a aba Grimório)</label>`}`)
 +card('Níveis e salvaguardas',tabela(['Nv','XP','DV','Atq',...col.map(x=>x[0]),'M','V','P','S','F'],c.xp.map((v,i)=>[i+1===n?`<b>▶ ${i+1}</b>`:i+1,v,c.dv[i],sinal(c.atq[i]),...col.map(x=>x[1](i+1)),...c.salv[i].split(' ')]))+(p.classe==='Pirata'?'<small>* Nos níveis 13–14, a Execução exige ainda salvaguarda contra Morte; falha = óbito.</small>':''))
 +card(`TAC0 ${thac}: d20 para acertar (antes de FOR ou DES)`,tabela(['CA',...cas],[['d20',...cas.map(a=>Math.max(2,a-c.atq[n-1]))]]))
 +card('Carga e movimento',tabela(['Até (mo)','Expl.','Enc.','Mi/dia','h/hex','Chance'],CARGA.map((l,i)=>[i<4?l[0]:'+1600',l[1]+"'",l[2]+"'",...l.slice(3)])))
 +card('Atributos (padrão B/X)',tabela(['Valor','Mod','Portas','Capangas','Lealdade'],[['3','-3','1:6',1,4],['4–5','-2','1:6',2,5],['6–8','-1','1:6',3,6],['9–12','0','2:6',4,7],['13–15','+1','3:6',5,8],['16–17','+2','4:6',6,9],['18','+3','5:6',7,10]]))
 +card('Regras da mesa',`<p>Cada golpe tira ao menos 1 DV; com 0 DV, o personagem morre e o XP se perde.</p><p>Salvaguarda: 1d20 igual ou maior que o valor.</p><p>XP: 1 por po de tesouro levado à civilização; 150 por função ativa na sessão; 100 por sala ou marco inédito; 500 por documento sobre Barbarosa.</p><p>Arma de fogo: falha em 1–2 (1–4 com umidade); recarga de uma rodada; +1 à queima-roupa.</p>`)
 +card('Moedas',`1 pl = 5 po. 1 po = 2 pe = 10 pp = 100 pc. Cada moeda pesa 1.`)}
function tela(){
 const x=calc(),{n,c,m,f}=x,prox=c.xp[n],max=x.v('DV máx'),dv=Math.max(0,max-p.dano),magico=temMagia(),hash=location.hash.slice(1)||'ficha',aba=hash==='grimorio'&&!magico?'ficha':hash,ls=locais();
 const ed=k=>`<button class="mini" data-aj="${k}">${k} ${k==='DV máx'?x.v(k):sinal(x.v(k))}${x.ast(k)}</button>`;
 const sel=(id,t)=>`<select id="${id}" aria-label="${t}">${ls.map(l=>op(l.k,l.nome+' ('+texto(l.k)+')')).join('')}</select>`;
 const moeda=`<select id="moeda" aria-label="Moeda">${MOEDAS.map(k=>op(k,k)).join('')}</select>`;
 const guarda={};['mqtd','moeda','de','para'].forEach(i=>guarda[i]=$('#'+i)?.value);
 $('#app').dataset.aba=aba;
 $('#app').innerHTML=`<div class="topo"><span>DV ${dv}/${max}</span><span>CA ${x.v('CA')}</span><span>Mov ${f[0]}'</span><span>${x.peso} mo</span></div>
 <nav>${[['ficha','Ficha'],['inventario','Inventário'],...(magico?[['grimorio','Grimório']]:[]),['classe','Classe']].map(([k,t])=>`<a href="#${k}" class="${k===aba?'ativa':''}">${t}</a>`).join('')}<a href="notas.html?de=${esc(p.id)}">Notas</a></nav>
 <p class="aviso" role="status">${p.morto?'☠ Morto. O XP foi perdido.':aviso}</p>
 <section class="cab"><label>Nome<input data-campo="nome" value="${esc(p.nome)}"></label><label>Jogador<input data-campo="jogador" value="${esc(p.jogador)}"></label>
 <label>Classe<select data-campo="classe">${Object.keys(CLASSES).map(k=>op(k,k,p.classe)).join('')}</select></label><label>Alinhamento<select data-campo="alin">${['Ordeiro(a)','Neutro(a)','Caótico(a)'].map(k=>op(k,k,p.alin)).join('')}</select></label>
 <div>Nível ${n}<br><span class="num">XP ${+p.xp}${prox?' / '+prox:''}</span></div><button data-a="abrexp" class="forte">+ XP</button></section>
 ${xpAberto?card('Experiência',`<div class="cab"><label>Temporada<input id="xt" type="number"></label><label>Sessão<input id="xs" type="number"></label><label>Título<input id="xn"></label><label>XP ganho<input id="xv" type="number"></label></div><button class="forte" data-a="xp">Adicionar XP</button> <button data-a="abrexp">Fechar</button>
 ${p.log.map((r,i)=>`<div class="item"><div><small>${r.t?'T'+esc(r.t):''} ${r.s?'S'+esc(r.s):''}</small><span class="nome">${esc(r.n||'sem título')}</span><b>${sinal(+r.v)} XP</b><button data-a="rmxp" data-k="${i}" aria-label="Apagar registro">✕</button></div></div>`).reverse().join('')}`):''}
 <div class="painel"><div class="aba ficha"><section><div class="combate"><button class="escudo" data-aj="CA">CA<br><span class="num">${x.v('CA')}${x.ast('CA')}</span></button>
 <div>DV <span class="num">${dv}/${max}</span><br><button data-a="dano" aria-label="Dano">−</button> <input id="golpe" type="number" value="1" min="1" aria-label="Quantos DV"> <button data-a="cura" aria-label="Cura">+</button></div><div>${ed('CaC')}<br>${ed('Dist')}<br>${ed('DV máx')}</div></div></section>
 <section class="duas"><div>${ATR.map((a,i)=>`<div class="atr"><span>${a}</span><button class="mini num" data-atr="${i}" aria-label="Alterar ${a}">${+p.atr[i]}</button><span>${sinal(m[i])}</span><small>${efeito(i,+p.atr[i])}</small></div>`).join('')}</div><div class="salv">${SALV.map(s=>`<div><button class="sv" data-aj="${s}" aria-label="Alterar salvaguarda ${s}">${x.v(s)}${x.ast(s)}</button><span>${s.replaceAll('/',' / ')}</span></div>`).join('')}</div><small class="dica">Toque em um atributo ou salvaguarda para alterar. O asterisco marca valor alterado à mão.</small></section>
 ${card('Armas',armas(x))}${card('Carga',carga(x))}</div>
 <div class="aba inv"><section>${carga(x)}<button class="forte largo" data-a="mercado">Comprar itens</button></section>
 <section>${det('moedas','<b>Moedas</b>',`${tabela(['Local',...MOEDAS],ls.filter(l=>MOEDAS.some(k=>saldo(l.k,k))).map(l=>[esc(l.nome),...MOEDAS.map(k=>saldo(l.k,k)||'–')]))}
 <div class="linha"><input id="mqtd" type="number" placeholder="Qtd" aria-label="Quantidade">${moeda}</div><label>De / em${sel('de','Origem')}</label><label>Para${sel('para','Destino')}</label>
 <div class="linha"><button data-a="receber">Receber</button><button data-a="pagar">Pagar</button><button class="forte" data-a="mover">Mover</button></div><small>Receber e pagar usam o local “De / em”.</small>`)}</section>
 ${ls.map(contHTML).join('')}
 <section>${det('novo','<b>+ Novo contêiner</b>',`<label>Nome<input id="cn" placeholder="ex.: Baú no quarto"></label><label>Capacidade (0 = sem limite)<input id="cc" type="number"></label><label>Descrição<input id="cd"></label><label><span><input type="checkbox" id="cm"> Carrego comigo (conta no peso)</span></label><button data-a="crialoc">Criar</button>`)}</section></div>
 <div class="aba grim">${magico?grimorioHTML(x):''}</div><div class="aba ref">${referencia(x)}</div></div>`;
 for(const[i,v]of Object.entries(guarda))if(v&&[...($('#'+i)?.options||[{value:v}])].some(o=>o.value===v))$('#'+i).value=v;
}
// Elmo só com armadura pesada vestida
function elmo(){const veste=l=>soltos(l)==='corpo';if(p.itens.some(i=>i.q>0&&veste(i.local)&&PESADAS.includes(info(i).a)))return;
 p.itens.filter(i=>info(i).a==='elmo'&&veste(i.local)).forEach(o=>{o.local='mochila';junta(o);aviso+=' O Elmo exige armadura pesada e foi para a mochila.'})}
function vizinho(j,d){const o=p.itens[j];for(let k=+j+d;p.itens[k];k+=d)if(onde(p.itens[k].local)===onde(o.local)){[p.itens[j],p.itens[k]]=[p.itens[k],o];return}}
const salvar=()=>{elmo();p.em=Date.now();gravar(lista);tela()};
const salvaComMov=antes=>{const d=calc().f[0];if(d!==antes)aviso+=` Movimento agora: ${d}'.`;salvar()};
// Troca o número por um campo no mesmo lugar. Enter ou tocar fora confirma; Esc cancela.
function editaNoLugar(botao,valor,dica,rotulo,aplica){const c=document.createElement('input');c.type='number';c.className='edita';c.value=valor;c.placeholder=dica;c.setAttribute('aria-label',rotulo);
 let feito=false;const fim=ok=>{if(feito)return;feito=true;const v=c.value.trim();if(!ok||v===valor){c.replaceWith(botao);return}aplica(v)};
 c.onblur=()=>fim(true);c.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fim(true)}else if(e.key==='Escape'){e.preventDefault();fim(false)}};
 botao.replaceWith(c);c.focus();c.select()}
function junta(o){const t=p.itens.find(x=>x!==o&&x.n===o.n&&soltos(x.local)===soltos(o.local));if(t){t.q+=o.q;t.g=(t.g||0)+(o.g||0);p.itens.splice(p.itens.indexOf(o),1)}}
function adiciona(n,q,local){const t=p.itens.find(o=>o.n===n&&soltos(o.local)===local);t?t.q+=q:p.itens.push({n,q,local})}
// Fichas de versões anteriores
function migra(){p.locais??=[];p.grim??=[];p.mem??=[];p.rituais??=[];p.falhas??=[];p.fechadas??=[];p.log=p.log.map(r=>typeof r==='number'?{v:r}:r);
 if(!p.bolsos){const m=p.moedas||{},carr=p.itens.some(i=>i.n==='Mochila')?'mochila':'corpo';p.bolsos={[carr]:{},guardado:{...p.guard}};MOEDAS.forEach(k=>p.bolsos[carr][k]=+m[k]||0);if(m['po guardado'])p.bolsos.guardado.po=+m['po guardado'];delete p.moedas;delete p.guard}
 p.itens.forEach(i=>{if(i.n==='Bolsa de munição (20 disparos)')i.n='Bolsa de munição'});
 for(const[a,b]of[['Corpo a corpo','CaC'],['Distância','Dist'],['DV máximo','DV máx']])if(a in p.aj){p.aj[b]=p.aj[a];delete p.aj[a]}}
// Arrastar pela alça
function solta(j,el){const cont=el?.closest('[data-loc]');if(!cont)return;const o=p.itens[j],loc=cont.dataset.loc,sobre=el.closest('[data-j].item'),alvo=sobre&&p.itens[sobre.dataset.j];
 if(o===alvo)return;if(info(o).cap&&o.n!=='Mochila'&&!FIXOS[loc]&&!p.locais.some(c=>c.k===loc)){aviso='Um recipiente não entra em outro.';return tela()}
 if(alvo&&onde(o.local)===loc){const k=p.itens.indexOf(alvo);[p.itens[j],p.itens[k]]=[alvo,o];return salvar()}
 p.itens.splice(j,1);o.local=loc;alvo?p.itens.splice(p.itens.indexOf(alvo),0,o):p.itens.push(o);junta(o);salvar()}
if(!p)$('#app').innerHTML='<p>Ficha não encontrada. <a href="index.html">Voltar</a></p>';else{
migra();elmo();tela();$('#app').addEventListener('input',e=>{if(e.target.dataset.r)ritAtualiza()});onhashchange=()=>{aviso='';tela();scrollTo(0,0)};
$('#app').addEventListener('toggle',e=>{const{d,c}=e.target.dataset;if(d)e.target.open?abertos.add(d):abertos.delete(d);if(c)e.target.open?fechados.delete(c):fechados.add(c)},true);
let arr=null;
$('#app').onpointerdown=e=>{const a=e.target.closest('.alca');if(!a)return;e.preventDefault();const el=a.closest('.item');arr={j:+el.dataset.j,el};el.classList.add('arrastando');a.setPointerCapture(e.pointerId)};
$('#app').onpointermove=e=>{if(!arr)return;if(e.clientY<90)scrollBy(0,-14);else if(e.clientY>innerHeight-90)scrollBy(0,14);
 document.querySelector('.alvo')?.classList.remove('alvo');document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-loc]')?.classList.add('alvo')};
$('#app').onpointerup=$('#app').onpointercancel=e=>{if(!arr)return;const{j,el}=arr;arr=null;el.classList.remove('arrastando');document.querySelector('.alvo')?.classList.remove('alvo');if(e.type==='pointerup')solta(j,document.elementFromPoint(e.clientX,e.clientY))};
$('#app').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.g)return grimClique(b);const{a,j,aj,k,atr}=b.dataset;if(!a&&!aj&&!atr)return;aviso='';const antes=calc().f[0];
 if(atr)return editaNoLugar(b,String(p.atr[atr]),'',`${ATR[atr]}, de 1 a 25`,v=>{const n=Math.round(+v);if(!(n>=1&&n<=25)){aviso='Valor de atributo inválido.';return tela()}p.atr[atr]=n;salvaComMov(antes)});
 if(aj){const x=calc();return editaNoLugar(b,x.ast(aj)?String(x.v(aj)):'',String(x.auto[aj]),`${aj}: ${x.contas[aj]}. Vazio volta ao automático`,v=>{delete p.aj[aj];if(v!==''&&!isNaN(v))p.aj[aj]=+v;salvaComMov(antes)})}
 const o=p.itens[j];
 if(a==='mercado')return abreMercado();
 if(a==='abrexp'){xpAberto=!xpAberto;return tela()}
 if(a==='dano'||a==='cura'){const g=Math.abs(+$('#golpe').value||0),max=calc().v('DV máx');p.dano=a==='dano'?Math.min(max,p.dano+g):Math.max(0,p.dano-g);
  if(a==='cura')p.morto=false;else if(p.dano>=max&&await ask('DV zerado. Registrar a morte? O XP será perdido.',null,'Registrar morte')){p.morto=true;p.xp=0;p.log=[]}}
 if(a==='xp'){const v=Math.round(+$('#xv').value||0);if(!v||p.morto)return;const nv=nivel(p);p.xp+=v;p.log.push({t:$('#xt').value,s:$('#xs').value,n:$('#xn').value,v});if(nivel(p)>nv)aviso='Subiu para o nível '+nivel(p)+'!'}
 if(a==='rmxp'){if(!await ask('Apagar este XP?',null,'Apagar'))return;p.xp=Math.max(0,p.xp-p.log[k].v);p.log.splice(k,1)}
 if(a==='uso'){const t=info(o).u*o.q,r=t-(o.g||0);o.g=t-(r===+k+1?+k:+k+1)}
 if(a==='sobe'||a==='desce')vizinho(+j,a==='sobe'?-1:1);
 if(a==='mais')o.q++;
 if(a==='menos'){o.q=Math.max(0,o.q-1);o.g=Math.min(o.g||0,(info(o).u||0)*o.q)}
 if(a==='tirar'){if(!await ask('Remover '+o.n+'?',null,'Remover'))return;p.itens.splice(j,1)}
 if(['receber','pagar','mover'].includes(a)){const q=Math.abs(Math.round(+$('#mqtd').value||0)),md=$('#moeda').value,de=$('#de').value,para=$('#para').value;
  if(a!=='receber'&&q>saldo(de,md)){aviso='Moedas insuficientes nesse local.';return tela()}
  muda(de,md,a==='receber'?q:-q);if(a==='mover')muda(para,md,q)}
 if(a==='crialoc'){const nome=$('#cn').value.trim();if(!nome)return;const id=Date.now();p.locais.push({id,k:'c:'+id,nome,cap:Math.max(0,+$('#cc').value||0),desc:$('#cd').value,comigo:$('#cm').checked});abertos.delete('novo')}
 if(a==='rmloc'){if(!await ask('Apagar o contêiner? Itens e moedas vão para o Corpo.',null,'Apagar'))return;p.locais=p.locais.filter(c=>c.k!==k);p.itens.filter(i=>i.local===k).forEach(i=>i.local='corpo');MOEDAS.forEach(m=>muda('corpo',m,saldo(k,m)));delete p.bolsos[k]}
 if(a==='trocamun'){trocando=trocando===+j?null:+j;return tela()}
 if(a==='usamun'){o.mun=k;trocando=null}
 if(a==='atira'||a==='recolhe'){const{atual}=municaoDe(o,info(o).n),s=pilhas(atual).find(x=>a==='atira'?restam(x)>0:x.g>0);if(s){o.mun=atual;s.g=(s.g||0)+(a==='atira'?1:-1)}}
 salvaComMov(antes)};
$('#app').onchange=e=>{const t=e.target,{q,local,estado,campo}=t.dataset;
 if(t.dataset.g||t.dataset.r)return grimMuda(t);
 if(campo){if(campo==='nome'&&!t.value.trim())return tela();p[campo]=t.value;return salvar()}
 if(q!==undefined){const o=p.itens[q];o.q=Math.max(0,Math.round(+t.value||0));o.g=Math.min(o.g||0,(info(o).u||0)*o.q)}else if(local!==undefined){const o=p.itens[local];o.local=t.value;junta(o)}else if(estado!==undefined)p.itens[estado].estado=t.value;else return;
 aviso='';salvar()};
}
