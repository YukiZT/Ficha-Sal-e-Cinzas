let carrinho={},destino='mochila',debitar=true,origem='corpo',cat='Tudo',busca='';
const M=document.createElement('dialog');M.id='mercado';M.setAttribute('aria-label','Mercado');document.body.append(M);
const produtos=()=>[...LOJA,...KITS.map(k=>({cat:'Kits',desc:'',n:'Kit '+k[0],c:k[1],m:'po',itens:k[2].split(',').map(s=>{const[n,q]=s.split('*');return[n,+q||1]})}))];
// Com a mochila como destino padrão, o que se veste vai ao corpo e animais vão para a montaria
function localDe(n){const i=CAT[n];if(i.animal)return destino==='guardado'?destino:'montaria';
 if(destino==='mochila'&&(i.a||i.cap))return'corpo';return destino}
function aplica(){const todos=produtos(),custo={};
 for(const[nome,q]of Object.entries(carrinho)){const x=todos.find(i=>i.n===nome);custo[x.m]=(custo[x.m]||0)+x.c*q;
  for(const[n,k]of x.itens||[[x.n,1]])adiciona(n,k*q,localDe(n))}
 return custo}
function previa(){const itens=p.itens,bolsos=p.bolsos,antes=calc();p.itens=structuredClone(itens);p.bolsos=structuredClone(bolsos);
 const custo=aplica(),falta=debitar&&Object.entries(custo).some(([m,v])=>saldo(origem,m)<v);
 if(debitar)for(const m in custo)muda(origem,m,-custo[m]);
 const depois=calc();p.itens=itens;p.bolsos=bolsos;return{antes,depois,custo,falta}}
function resumo(){const r=previa(),n=Object.values(carrinho).reduce((a,b)=>a+b,0);
 M.querySelector('#resumo').innerHTML=`<div>Peso<br>${r.antes.peso} → ${r.depois.peso} mo</div><div>Movimento<br>${r.antes.f[0]}' → ${r.depois.f[0]}'</div>
 <div>Encontro<br>${r.antes.f[4]} → ${r.depois.f[4]}</div><div>Gasto: ${Object.entries(r.custo).map(([m,v])=>v+' '+m).join(', ')||'0'}<br>Tem: ${texto(origem)}</div>`;
 const b=M.querySelector('[data-m=comprar]');b.disabled=!n||r.falta;b.textContent=r.falta?'Faltam moedas':`Comprar (${n})`}
const ORDEM=['Munição','Consumíveis','Exploração','Contêineres','Armas','Armaduras leves','Armaduras pesadas','Escudo e elmo','Ervas','Kits','Animais','Outros'];
const grupo=i=>i.a?(PESADAS.includes(i.a)?'Armaduras pesadas':i.a==='couro'?'Armaduras leves':'Escudo e elmo'):i.cat;
function produtosHTML(){const arm=CLASSES[p.classe].arm;
 M.querySelector('#lista').innerHTML=produtos().filter(i=>(cat==='Tudo'||cat==='Carrinho'&&carrinho[i.n]||i.cat===cat)&&i.n.toLowerCase().includes(busca.toLowerCase())).sort((a,b)=>ORDEM.indexOf(grupo(a))-ORDEM.indexOf(grupo(b))).map((i,k,l)=>{const titulo=!k||grupo(l[k-1])!==grupo(i)?`<h2>${grupo(i)}</h2>`:'';
  const veto=i.a&&!arm.includes(i.a),det=veto?'Vetado à sua classe':i.itens?i.itens.map(([n,q])=>(q>1?q+'× ':'')+n).join(', '):[i.d?'Dano '+i.d:'',i.ca?'CA '+i.ca:'',i.p?'peso '+i.p:''].filter(Boolean).join(', ');
  const txt=[det,i.desc].filter(Boolean).join('. ');
  return titulo+`<div class="prod"><div class="qtd"><button data-m="-" data-n="${esc(i.n)}" aria-label="Menos ${esc(i.n)}">−</button><span>${carrinho[i.n]||0}</span><button data-m="+" data-n="${esc(i.n)}" aria-label="Mais ${esc(i.n)}" ${veto?'disabled':''}>+</button></div><div>${esc(i.n)}<details class="curta"><summary>${esc(txt)}</summary>${esc(txt)}</details></div><b>${i.c} ${i.m}</b><div class="longa">${esc(txt)}</div></div>`}).join('')||'<p>Nada por aqui.</p>'}
function abreMercado(){carrinho={};destino='mochila';debitar=true;cat='Tudo';busca='';origem=locais().map(l=>l.k).sort((a,b)=>saldo(b,'po')-saldo(a,'po'))[0];
 M.innerHTML=`<div class="m-topo"><h1>Mercado</h1><button data-m="fechar" aria-label="Fechar">✕</button></div><div id="resumo"></div>
 <div class="chips">${['Tudo','Munição','Consumíveis','Exploração','Contêineres','Armas','Armaduras','Ervas','Kits','Animais','Outros','Carrinho'].map(c=>`<button data-c="${c}" class="${c===cat?'forte':''}">${c}</button>`).join('')}</div>
 <div class="m-campos"><input id="busca" placeholder="Buscar" aria-label="Buscar"><select id="destino" aria-label="Guardar em">${locais().map(l=>`<option value="${esc(l.k)}" ${l.k===destino?'selected':''}>Para: ${esc(l.nome)}</option>`).join('')}</select><select id="origem" aria-label="Pagar com">${locais().map(l=>`<option value="${esc(l.k)}" ${l.k===origem?'selected':''}>Pagar com: ${esc(l.nome)}</option>`).join('')}</select></div>
 <label class="m-topo" style="flex-direction:row;justify-content:start"><input type="checkbox" id="debitar" checked> Debitar moedas</label><div id="lista"></div>
 <details class="m-topo" style="display:block"><summary>Item fora da lista</summary><div class="linha"><input id="inome" placeholder="Nome"><input id="ipeso" type="number" placeholder="Peso" style="width:80px"><button data-m="novo">Adicionar</button></div></details>
 <div class="m-pe"><button data-m="fechar">Voltar</button><button class="forte" data-m="comprar"></button></div>`;
 produtosHTML();resumo();M.showModal()}
M.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{m,n,c}=b.dataset;
 if(c){cat=c;M.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('forte',x===b));return produtosHTML()}
 if(m==='fechar')return M.close();
 if(m==='+'||m==='-'){const q=Math.max(0,(carrinho[n]||0)+(m==='+'?1:-1));q?carrinho[n]=q:delete carrinho[n];b.parentNode.querySelector('span').textContent=q;return resumo()}
 if(m==='novo'){const nome=M.querySelector('#inome').value.trim();if(!nome||CAT[nome])return;const w=+M.querySelector('#ipeso').value||0;p.itens.push({n:nome,p:w,q:1,local:destino,eq:w?0:1});aviso=nome+' adicionado.';M.close();return salvar()}
 if(m==='comprar'){const r=previa();if(r.falta||!Object.keys(carrinho).length)return;aplica();if(debitar)for(const k in r.custo)muda(origem,k,-r.custo[k]);
  aviso='Compra feita.'+(r.antes.f[0]!==r.depois.f[0]?` Movimento agora: ${r.depois.f[0]}'.`:'');M.close();salvar()}};
M.oninput=e=>{if(e.target.id==='busca'){busca=e.target.value;produtosHTML()}};
M.onchange=e=>{const t=e.target;if(t.id==='destino')destino=t.value;else if(t.id==='origem')origem=t.value;else if(t.id==='debitar')debitar=t.checked;else return;resumo()};
