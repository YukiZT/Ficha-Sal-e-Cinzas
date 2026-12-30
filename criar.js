const d6=()=>1+Math.random()*6|0;
const tres=()=>[d6(),d6(),d6()];
const soma=a=>a.reduce((x,y)=>x+y);
const opc=l=>l.map(o=>`<option>${o}</option>`).join('');
let trocado=false,rolando=false;
$('#app').innerHTML=`<section class="campos"><label>Nome<input id="nome"></label><label>Jogador<input id="jogador"></label>
<label>Classe<select id="classe">${opc(Object.keys(CLASSES))}</select></label><label>Alinhamento<select id="alin">${opc(['Ordeiro(a)','Neutro(a)','Caótico(a)'])}</select></label>
<label>XP inicial<input id="xp" type="number" inputmode="numeric" min="0" placeholder="0"></label></section>
<section><button id="rolar" class="forte">Rolar atributos e ouro</button>
${ATR.map((a,i)=>`<div class="atrl"><input type="checkbox" data-i="${i}" aria-label="Trocar ${a}"><b>${a}</b><input id="a${i}" type="number" min="3" max="18" aria-label="${a}"><span class="mod" id="m${i}">–</span></div>`).join('')}
<button id="trocar" disabled>Confirmar troca</button><p id="guia">Marque dois atributos (uma troca só).</p><label>Ouro (po)<input id="ouro" type="number" inputmode="numeric" min="0"></label></section>
<p class="aviso" id="erro" role="alert"></p><button id="criar" class="forte">Criar personagem</button>`;
const mods=()=>ATR.forEach((_,i)=>{const v=+$('#a'+i).value;$('#m'+i).textContent=v?sinal(mod(v)):'–'});
const marcados=()=>[...document.querySelectorAll('[data-i]:checked')].map(c=>+c.dataset.i);
$('#app').oninput=mods;
$('#app').addEventListener('change',e=>{if(e.target.dataset.i===undefined)return;if(marcados().length>2)e.target.checked=false;$('#trocar').disabled=trocado||marcados().length!==2});
$('#rolar').onclick=e=>{e.target.disabled=rolando=true;const fim=ATR.map(()=>soma(tres())),ouro=soma(tres())*10;let n=0;
 const t=setInterval(()=>{const u=++n>=18;ATR.forEach((_,i)=>$('#a'+i).value=u?fim[i]:soma(tres()));$('#ouro').value=u?ouro:soma(tres())*10;mods();if(u){clearInterval(t);rolando=false;e.target.textContent='Rolado'}},60)};
$('#trocar').onclick=()=>{const[x,y]=marcados(),a=$('#a'+x),b=$('#a'+y);if(rolando||!a.value||!b.value)return $('#guia').textContent='Role ou digite os valores antes.';
 [a.value,b.value]=[b.value,a.value];trocado=true;mods();document.querySelectorAll('[data-i]').forEach(c=>{c.checked=false;c.disabled=true});$('#trocar').disabled=true;$('#guia').textContent=`Troca feita: ${ATR[x]} e ${ATR[y]}.`};
$('#criar').onclick=()=>{const atr=ATR.map((_,i)=>+$('#a'+i).value);
 if(rolando||!$('#nome').value.trim()||atr.some(v=>v<3||v>18))return $('#erro').textContent='Preencha o nome e os seis atributos (3 a 18).';
 const p={id:String(Date.now()),regras:VERSAO_REGRAS,nome:$('#nome').value.trim(),jogador:$('#jogador').value,campanha:'Sal & Cinzas',alin:$('#alin').value,classe:$('#classe').value,
 xp:Math.max(0,+$('#xp').value||0),atr,dano:0,morto:false,bolsos:{corpo:{po:+$('#ouro').value||0}},itens:[],aj:{},log:[],notas:'',idiomas:'Comum, Alinhamento'};
 gravar([...ler(),p]);location.href='ficha.html?id='+p.id};
