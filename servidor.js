// Adaptado da Ficha Caves & Hexes, idealizada e desenvolvida por Thomas Elmer (AGPL-3.0).
// Alterações de Sal & Cinzas em 01/01/2027. Ver LICENSE e README.md.
// Firebase Realtime Database pela API REST, sem SDK. A URL fica em config.js.
const Fb=(()=>{
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
 const u=(p,m)=>FB.replace(/\/+$/,'')+'/'+p+'.json'+(m?'?print=silent&x-http-method-override='+m:''); // silent: o servidor não devolve o que acabou de receber
 // POST com o método no parâmetro: requisição simples, sem preflight de CORS
 const send=(p,m,b)=>fetch(u(p,m),{method:'POST',body:JSON.stringify(b)}).then(r=>{if(!r.ok)throw Error(r.status)});
 /** Último envio de uma página que está fechando. @returns {boolean} se o navegador aceitou (até 64 KB) */
 const adeus=(p,m,b)=>navigator.sendBeacon(u(p,m),JSON.stringify(b));
 const get=p=>fetch(u(p)).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
 /** Chave em ordem de tempo (horário em base 36 e sufixo aleatório): ordenar as chaves ordena por criação. */
 const key=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 /** Aplica v no caminho p do cache, como pede o streaming. null apaga. __proto__ e afins vêm da rede e são ignorados. */
 function setp(o,p,v){const k=p.split('/').filter(Boolean);if(k.some(x=>x=='__proto__'||x=='constructor'||x=='prototype'))return o;if(!k.length)return v&&typeof v=='object'?v:{};
  let t=o;for(const x of k.slice(0,-1))t=t[x]&&typeof t[x]=='object'?t[x]:(t[x]={});v==null?delete t[k.at(-1)]:t[k.at(-1)]=v;return o}
 /** Escuta o caminho p e chama f(cache, caminho, dado, 'put' ou 'patch') a cada mudança. Sem conexão ou permissão, tenta de novo em 10 s. leve: não guarda o cache. */
 function listen(p,f,leve){let es;const st={o:{},on:0,er:0,close(){st.x=1;es?.close()}};
  const go=()=>{if(st.x)return;es=new EventSource(u(p));
   const ev=(n,g)=>es.addEventListener(n,e=>{const {path,data}=JSON.parse(e.data);g(path,data);st.on=1;st.er=0;f(st.o,path,data,n)});
   ev('put',(q,d)=>{if(!leve)st.o=setp(st.o,q,d)});ev('patch',(q,d)=>{if(!leve)Object.entries(d||{}).forEach(([k,v])=>st.o=setp(st.o,q+'/'+k,v))});
   const re=()=>{if(st.er||st.x)return;st.er=1;es.close();f(st.o);setTimeout(go,1e4)};
   es.addEventListener('cancel',re);es.addEventListener('auth_revoked',re);es.onerror=()=>es.readyState==2&&re()};
  go();return st}
 const MES=2592e6,DIA=864e5;
 const old=(p,f,ms)=>fetch(u(p)+'?orderBy=%22'+f+'%22&startAt=0&endAt='+(Date.now()-ms-9e5)).then(r=>r.ok?r.json():null).then(o=>Object.keys(o||{}));
 const nul=a=>Object.fromEntries(a.map(k=>[k,null]));
 /** Limpeza: rolagens com mais de 30 dias e fichas sem sinal há 1 dia, ou há 30 se têm comando por aplicar: apagar antes perderia o XP ou o item que está a caminho.
  * O plano gratuito do Firebase não roda tarefas agendadas, então quem abre a página limpa. 15 min de margem para relógio adiantado. */
 function gc(){old('rolagens','t',MES).then(k=>k.length&&send('','PATCH',nul(k.map(k=>'rolagens/'+k)))).catch(()=>{});
  old('fichas','ts',DIA).then(async k=>{if(!k.length)return;const c=await get('cmd')||{},v=await old('fichas','ts',MES);k=k.filter(k=>!c[k]||v.includes(k));k.length&&await send('','PATCH',nul(k.flatMap(k=>['fichas/'+k,'cmd/'+k])))}).catch(()=>{})}
 if(FB){gc();setInterval(gc,36e5)}
 return {esc,send,adeus,get,key,listen,MES}})();

