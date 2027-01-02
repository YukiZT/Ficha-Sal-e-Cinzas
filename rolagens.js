// Rolagem de dados com histórico visível para todos (se config.js tiver a URL do banco).
const QK='salcinzas_quem';let quem={q:'',p:''};
try{quem=JSON.parse(localStorage.getItem(QK))||quem}catch{}
if(!quem.q){const u=ler().sort((a,b)=>(b.em||0)-(a.em||0))[0];if(u)quem={q:u.jogador||'',p:u.nome}}
Dz.cfg.who=()=>({q:quem.q.trim()||'Jogador sem nome',p:quem.p.trim()});
Dz.cfg.cls={btn:'',card:'cd',pri:'forte'};
Dz.cfg.fail=()=>ok('Rolagem não enviada: sem conexão com o servidor');
Dz.cfg.ex=`<div class="quem"><label>Jogador<input id="qq" value="${esc(quem.q)}"></label><label>Personagem<input id="qp" list="pjs" value="${esc(quem.p)}"></label><datalist id="pjs">${ler().map(p=>`<option value="${esc(p.nome)}">`).join('')}</datalist></div>`;
$('#m').innerHTML=Dz.view();Dz.mount();
$('#m').addEventListener('input',e=>{if(e.target.id!=='qq'&&e.target.id!=='qp')return;quem={q:$('#qq').value,p:$('#qp').value};try{localStorage.setItem(QK,JSON.stringify(quem))}catch{}const w=Dz.cfg.who();$('#dzw').textContent='Rolando como '+w.q+(w.p?' · '+w.p:'')});
