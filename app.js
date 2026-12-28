'use strict';
/* DiFit MVP — dados locais (demonstração). Sem servidor ainda. */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const today=()=>new Date().toISOString().slice(0,10);
const fmtDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('pt-BR'):'';

const EXERCISES=[
 ['Supino reto com barra','Peito','Barra','bench-press',2],['Supino inclinado com halteres','Peito','Halteres','incline-db-press',2],['Crucifixo no voador','Peito','Máquina','pec-deck',2],['Flexão de braço','Peito','Peso corporal','push-up',2],
 ['Puxada frontal','Costas','Polia','lat-pulldown',2],['Remada curvada','Costas','Barra','barbell-row',2],['Remada baixa','Costas','Polia','seated-cable-row',2],['Levantamento terra','Costas','Barra','deadlift',2],
 ['Agachamento livre','Pernas','Barra','squat',2],['Leg press 45°','Pernas','Máquina','leg-press',2],['Cadeira extensora','Pernas','Máquina','leg-extension',2],['Mesa flexora','Pernas','Máquina','leg-curl',2],['Afundo com halteres','Pernas','Halteres','db-lunge',2],['Elevação de panturrilha','Pernas','Máquina','standing-calf-raise',2],
 ['Desenvolvimento com halteres','Ombros','Halteres','dumbbell-shoulder-press',2],['Elevação lateral','Ombros','Halteres','lateral-raise',2],['Elevação frontal','Ombros','Halteres','dumbbell-front-raise',2],
 ['Rosca direta','Bíceps','Barra','barbell-curl',2],['Rosca alternada','Bíceps','Halteres','bicep-curl',2],['Rosca martelo','Bíceps','Halteres','hammer-curl',2],
 ['Tríceps na polia','Tríceps','Polia','tricep-pushdown',2],['Tríceps testa','Tríceps','Barra','skull-crusher',2],['Mergulho no banco','Tríceps','Peso corporal','bench-dips',2],
 ['Prancha abdominal','Abdômen','Peso corporal','plank',1],['Abdominal supra','Abdômen','Peso corporal','crunches',2],['Elevação de pernas','Abdômen','Peso corporal','lying-leg-raise',2],
 ['Esteira caminhada inclinada','Cardio','Esteira','incline-treadmill-walk',1],['Bicicleta ergométrica','Cardio','Bike','stationary-bike',1],['Elíptico','Cardio','Máquina','elliptical-trainer',1],
 ['Stiff','Glúteos','Barra','romanian-deadlift',2],['Elevação pélvica','Glúteos','Barra','hip-thrust',2],['Cadeira abdutora','Glúteos','Máquina','hip-abduction',2],
 ['Spinning intervalado','Cardio','Bike','cycling',1],['Remo ergômetro','Cardio','Máquina','rowing-machine',2]
].map((e,i)=>({id:'ex'+i,name:e[0],group:e[1],equip:e[2],gif:e[3],poses:e[4]}));

function seed(){
  const personal={id:'u-personal',name:'Diana Rios',email:'personal@difit.app',pass:'difit123',role:'personal',whats:''};
  const aluno={id:'u-aluno',name:'Fredson Fagundes',email:'aluno@difit.app',pass:'difit123',role:'aluno',personalId:personal.id,goal:'Perder peso e ganhar força'};
  const aluno2={id:'u-aluno2',name:'Maria Clara',email:'maria@difit.app',pass:'difit123',role:'aluno',personalId:personal.id,goal:'Hipertrofia'};
  const w1={id:'w1',name:'Treino A · Peito e tríceps',alunoId:aluno.id,personalId:personal.id,items:[
    {exId:'ex0',sets:4,reps:'10',load:40,rest:90},{exId:'ex1',sets:3,reps:'12',load:16,rest:60},
    {exId:'ex2',sets:3,reps:'15',load:35,rest:45},{exId:'ex20',sets:3,reps:'12',load:25,rest:45}]};
  const w2={id:'w2',name:'Treino B · Pernas',alunoId:aluno.id,personalId:personal.id,items:[
    {exId:'ex8',sets:4,reps:'8',load:60,rest:120},{exId:'ex9',sets:3,reps:'12',load:120,rest:90},
    {exId:'ex11',sets:3,reps:'12',load:30,rest:60},{exId:'ex13',sets:4,reps:'15',load:50,rest:45}]};
  const past=[0,1,2,3,4,5].map(i=>({id:'h'+i,alunoId:aluno.id,workoutName:i%2?'Treino B · Pernas':'Treino A · Peito e tríceps',
    date:new Date(Date.now()-(12-i*2)*864e5).toISOString().slice(0,10),minutes:48+i*3,volume:3200+i*420,
    loads:{'Supino reto com barra':34+i*2,'Agachamento livre':50+i*3}}));
  return {users:[personal,aluno,aluno2],workouts:[w1,w2],history:past,
    measures:[{id:'m1',alunoId:aluno.id,date:'2026-12-01',weight:88,waist:102,arm:36},
              {id:'m2',alunoId:aluno.id,date:'2026-12-22',weight:86.4,waist:99,arm:36.5}],
    messages:[{id:'msg1',from:personal.id,to:aluno.id,text:'Bom dia! Hoje é Treino A. Capricha no supino 💪',at:Date.now()-36e5},
              {id:'msg2',from:aluno.id,to:personal.id,text:'Combinado! Faço às 18h.',at:Date.now()-3e6}],
    charges:[{id:'c1',alunoId:aluno.id,desc:'Mensalidade dezembro',value:150,due:'2026-12-10',paid:true},
             {id:'c2',alunoId:aluno.id,desc:'Mensalidade janeiro',value:150,due:'2027-01-10',paid:false},
             {id:'c3',alunoId:aluno2.id,desc:'Mensalidade janeiro',value:180,due:'2027-01-05',paid:false}],
    customExercises:[]};
}
let DB;
try{DB=JSON.parse(localStorage.getItem('difit-db'))||seed()}catch(e){DB=seed()}
const save=()=>localStorage.setItem('difit-db',JSON.stringify(DB));
save();
let session=localStorage.getItem('difit-session')||'';
let view='inicio', authMode='login', authRole='personal';
let libFilter='Todos', libSearch='', builder={name:'',alunoId:'',items:[]};
let exec=null, timerInt=null, timerLeft=0, elapsedInt=null;
let theme=localStorage.getItem('difit-theme')||'dark';document.documentElement.dataset.theme=theme;
window.toggleTheme=()=>{theme=theme==='dark'?'light':'dark';localStorage.setItem('difit-theme',theme);document.documentElement.dataset.theme=theme;render()};

const me=()=>DB.users.find(u=>u.id===session);
const allExercises=()=>EXERCISES.concat(DB.customExercises||[]);
const exById=id=>allExercises().find(e=>e.id===id)||{name:'Exercício',group:'',equip:''};
/* Animações dos exercícios: ilustrações RepDB (free tier, uso no app com crédito).
   Duas poses (início/pico) em crossfade = efeito GIF; pose única fica estática. */
const GIF_BASE='exercicios/';
function exThumb(e,cls){
  if(!e||!e.gif)return `<div class="ex-thumb ${cls||''}">▶</div>`;
  const img=(pose,extra)=>`<img src="${GIF_BASE}${e.gif}-${pose}.webp" alt="" loading="lazy" class="${extra}" onerror="this.remove()">`;
  return `<button type="button" class="ex-thumb gif ${cls||''}" onclick="showGif('${e.id}')" aria-label="Ver animação de ${esc(e.name)}">▶${img(e.poses===1?'main':'start','pose-a')}${e.poses===2?img('peak','pose-b'):''}</button>`;
}
window.showGif=id=>{
  const e=exById(id);if(!e.gif)return;
  let m=document.querySelector('#gif-modal');if(m)m.remove();
  m=document.createElement('div');m.id='gif-modal';m.className='gif-modal';
  m.innerHTML=`<div class="gif-card"><button class="gif-close" onclick="document.querySelector('#gif-modal').remove()" aria-label="Fechar">×</button>
  <div class="ex-thumb gif big">▶<img src="${GIF_BASE}${e.gif}-${e.poses===1?'main':'start'}.webp" alt="${esc(e.name)}" class="pose-a" onerror="this.remove()">${e.poses===2?`<img src="${GIF_BASE}${e.gif}-peak.webp" alt="" class="pose-b" onerror="this.remove()">`:''}</div>
  <h3>${esc(e.name)}</h3><small>${esc(e.group)} · ${esc(e.equip)}</small>
  <p class="credit">Exercise data by <a href="https://repdb.co" rel="nofollow" target="_blank">RepDB (repdb.co)</a></p></div>`;
  m.addEventListener('click',ev=>{if(ev.target===m)m.remove()});
  document.body.appendChild(m);
};

const myAlunos=()=>DB.users.filter(u=>u.role==='aluno'&&u.personalId===session);
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)};

const ICONS={
 inicio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
 treinos:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/></svg>',
 exercicios:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
 progresso:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
 mais:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>'};

function logo(){return `<div class="logo"><img class="logo-img" src="logo-difit-horizontal.png?v=6" alt="DiFit Personal Trainer"></div>`}
function nav(){
  const items=[['inicio','Início'],['treinos','Treinos'],['exercicios','Exercícios'],['progresso','Progresso'],['mais','Mais']];
  return `<nav class="nav">${items.map(([v,l])=>`<button class="${view===v?'on':''}" onclick="go('${v}')">${ICONS[v]}${l}</button>`).join('')}</nav>`;
}
window.go=v=>{view=v;render();window.scrollTo(0,0)};

function render(){
  clearInterval(timerInt);clearInterval(elapsedInt);
  const u=me();
  if(!u){renderAuth();return}
  const screens={inicio:vInicio,treinos:vTreinos,exercicios:vExercicios,progresso:vProgresso,mais:vMais,
    alunos:vAlunos,montar:vMontar,executar:vExecutar,chat:vChat,financeiro:vFinanceiro,medidas:vMedidas};
  $('#app').innerHTML=`<main class="screen">${(screens[view]||vInicio)(u)}</main>${nav()}`;
  if(view==='executar'&&exec){const tick=()=>{const el=$('#elapsed');if(!el)return;const s2=Math.floor((Date.now()-exec.started)/1000);el.textContent=Math.floor(s2/60)+'m '+String(s2%60).padStart(2,'0')+'s'};tick();elapsedInt=setInterval(tick,1000)}
}
function header(u,title,sub){
  return `<div class="top">${logo()}<div style="display:flex;gap:8px;align-items:center"><span class="pill">${u.role==='personal'?'Personal':'Aluno'}</span><button class="theme-btn" onclick="toggleTheme()" aria-label="Alternar tema">${theme==='dark'?'☀':'☾'}</button></div></div>
  <h1>${title}</h1><p class="sub">${sub}</p>`;
}

/* ---------- Acesso ---------- */
function renderAuth(){
  const invite=new URLSearchParams(location.search).get('convite');
  if(invite)authRole='aluno';
  $('#app').innerHTML=`<main class="screen">
    <div class="hero"><div class="hero-top"><button class="theme-btn" onclick="toggleTheme()" aria-label="Alternar tema">${theme==='dark'?'☀':'☾'}</button></div>
      <div class="logo-hero"><img src="logo-difit.png?v=6" alt="DiFit Personal Trainer"></div>
      <h1>Seu treino,<br>simples de seguir.</h1>
      <p class="sub">Personal monta. Aluno executa. Os dois acompanham a evolução.</p></div>
    <div class="seg">
      <button class="${authMode==='login'?'on':''}" onclick="setAuth('login')">Entrar</button>
      <button class="${authMode==='cadastro'?'on':''}" onclick="setAuth('cadastro')">Criar conta</button>
    </div>
    <div class="seg">
      <button class="${authRole==='personal'?'on':''}" onclick="setRole('personal')">Sou personal</button>
      <button class="${authRole==='aluno'?'on':''}" onclick="setRole('aluno')">Sou aluno</button>
    </div>
    <div class="card">
      ${invite?`<p class="pill">✓ Convite recebido — você entra ligado ao seu personal</p>`:''}
      ${authMode==='cadastro'?`<label>Nome completo</label><input id="a-name" placeholder="Seu nome" autocomplete="name">
      <label>WhatsApp</label><input id="a-whats" placeholder="(74) 99999-9999" inputmode="tel">`:''}
      <label>E-mail</label><input id="a-email" type="email" placeholder="voce@email.com" autocomplete="email">
      <label>Senha</label><input id="a-pass" type="password" placeholder="Sua senha" autocomplete="${authMode==='login'?'current-password':'new-password'}">
      <button class="btn lime mt" onclick="doAuth()">${authMode==='login'?'Entrar no DiFit':'Criar minha conta'}</button>
      ${authMode==='login'?`<p class="center mt"><button class="link" onclick="toast('Enviamos um link de recuperação para seu e-mail (demonstração)')">Esqueci minha senha</button></p>`:''}
    </div>
    <div class="demo"><b>Para testar agora:</b><br>
      Personal — personal@difit.app<br>Aluno — aluno@difit.app<br>Senha dos dois: <b>difit123</b></div>
  </main>`;
}
window.setAuth=m=>{authMode=m;renderAuth()};
window.setRole=r=>{authRole=r;renderAuth()};
window.doAuth=()=>{
  const email=$('#a-email').value.trim().toLowerCase(), pass=$('#a-pass').value;
  if(authMode==='login'){
    const u=DB.users.find(x=>x.email===email&&x.role===authRole);
    if(!u||u.pass!==pass){toast('E-mail, senha ou perfil incorretos');return}
    session=u.id;
  }else{
    const name=$('#a-name').value.trim();
    if(!name||!email.includes('@')||pass.length<6){toast('Preencha nome, e-mail válido e senha com 6+ letras');return}
    if(DB.users.some(x=>x.email===email)){toast('Este e-mail já tem conta');return}
    const invite=new URLSearchParams(location.search).get('convite');
    const u={id:uid(),name,email,pass,role:authRole,whats:$('#a-whats').value.trim(),
      personalId:authRole==='aluno'?(invite||DB.users.find(x=>x.role==='personal')?.id||''):''};
    DB.users.push(u);session=u.id;save();
  }
  localStorage.setItem('difit-session',session);view='inicio';render();
  toast('Bem-vindo(a) ao DiFit!');
};
window.logout=()=>{session='';localStorage.removeItem('difit-session');view='inicio';render()};

/* ---------- Início ---------- */
const greet=()=>{const h=new Date().getHours();return h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
function freqWeek(hist){
  const days=['S','T','Q','Q','S','S','D'],now=new Date(),dow=(now.getDay()+6)%7;
  const done=new Set(hist.map(h=>h.date));
  return `<div class="card"><h3>Frequência de treinos</h3><div class="freq">${days.map((d,i)=>{
    const dt=new Date(now);dt.setDate(now.getDate()-dow+i);
    const iso=dt.toISOString().slice(0,10),isDone=done.has(iso);
    return `<div><i class="${isDone?'done':i===dow?'today':''}">${isDone?'✓':i===dow?'!':''}</i><span>${d}</span></div>`}).join('')}</div></div>`;
}
function menuGrid(u){
  const t=(icon,label,view)=>`<button class="menu-tile" onclick="go('${view}')"><span class="avatar teal">${icon}</span>${label}</button>`;
  return `<div class="menu-grid">${t('🏋','Treinos','treinos')}${t('＋','Treinos extras','treinos')}
  ${t('⚖','Avaliações','medidas')}${t('📈','Meu progresso','progresso')}
  ${t('$','Faturas','financeiro')}${t('💬','Mensagens','chat')}</div>`;
}

function vInicio(u){
  if(u.role==='personal'){
    const alunos=myAlunos(), charges=DB.charges.filter(c=>alunos.some(a=>a.id===c.alunoId));
    const open=charges.filter(c=>!c.paid).reduce((s,c)=>s+c.value,0);
    const week=DB.history.filter(h=>alunos.some(a=>a.id===h.alunoId)&&Date.now()-new Date(h.date)<7*864e5).length;
    return `${header(u,'Olá, '+esc(u.name.split(' ')[0])+' 👋','Resumo dos seus alunos hoje.')}
    <div class="grid2">
      <div class="stat"><b>${alunos.length}</b><span>Alunos ativos</span></div>
      <div class="stat"><b>${week}</b><span>Treinos na semana</span></div>
      <div class="stat"><b>${DB.workouts.filter(w=>w.personalId===u.id).length}</b><span>Fichas montadas</span></div>
      <div class="stat"><b>${money(open)}</b><span>A receber</span></div>
    </div>
    <h2>Alunos</h2>
    ${alunos.map(a=>`<button class="item" onclick="go('alunos')"><div class="avatar">${esc(a.name[0])}</div>
      <div class="grow"><h3>${esc(a.name)}</h3><small>${esc(a.goal||'Sem objetivo definido')}</small></div><span>›</span></button>`).join('')||'<div class="card empty">Nenhum aluno ainda.<br>Convide pelo botão abaixo.</div>'}
    <button class="btn lime" onclick="invite()">＋ Convidar aluno por link</button>
    <div class="row mt"><button class="btn ghost" onclick="newWorkout()">Montar treino</button>
    <button class="btn ghost" onclick="go('financeiro')">Financeiro</button></div>`;
  }
  const ws=DB.workouts.filter(w=>w.alunoId===u.id);
  const hist=DB.history.filter(h=>h.alunoId===u.id);
  const last=hist[hist.length-1];
  return `${header(u,greet()+', '+esc(u.name.split(' ')[0])+'!','Pronto para o treino de hoje?')}
  ${freqWeek(hist)}
  ${ws[0]?`<div class="hero"><span class="pill">Treino de hoje</span>
    <h1 class="mt">${esc(ws[0].name)}</h1><p class="sub">${ws[0].items.length} exercícios · cerca de 50 min</p>
    <button class="btn lime" onclick="startExec('${ws[0].id}')">▶ INICIAR</button></div>`:''}
  ${menuGrid(u)}
  <div class="grid2">
    <div class="stat"><b>${hist.length}</b><span>Treinos feitos</span></div>
    <div class="stat"><b>${last?fmtDate(last.date).slice(0,5):'—'}</b><span>Último treino</span></div>
  </div>
  <h2>Minhas fichas</h2>
  ${ws.map(w=>`<button class="item" onclick="startExec('${w.id}')"><div class="avatar teal">🏋</div>
    <div class="grow"><h3>${esc(w.name)}</h3><small>${w.items.map(i=>esc(exById(i.exId).name)).join(' · ')}</small></div><span>›</span></button>`).join('')||'<div class="card empty">Seu personal ainda não montou sua ficha.</div>'}`;
}
window.invite=async()=>{
  const link=location.origin+location.pathname+'?convite='+session;
  try{await navigator.clipboard.writeText(link);toast('Link de convite copiado! Envie ao aluno.')}
  catch(e){prompt('Copie o link de convite:',link)}
};

/* ---------- Treinos / montador ---------- */
function vTreinos(u){
  const ws=u.role==='personal'?DB.workouts.filter(w=>w.personalId===u.id):DB.workouts.filter(w=>w.alunoId===u.id);
  return `${header(u,'Treinos',u.role==='personal'?'Fichas dos seus alunos.':'Toque numa ficha para treinar.')}
  ${ws.map(w=>{const a=DB.users.find(x=>x.id===w.alunoId);return `<div class="item"><div class="avatar teal">🏋</div>
    <div class="grow"><h3>${esc(w.name)}</h3><small>${u.role==='personal'?esc(a?.name||'')+' · ':''}${w.items.length} exercícios</small>
    <small>${w.items.map(i=>`${esc(exById(i.exId).name)} ${i.sets}×${esc(i.reps)}`).join('<br>')}</small></div>
    ${u.role==='aluno'?`<button class="btn small lime" onclick="startExec('${w.id}')">INICIAR</button>`
      :`<button class="icon-btn" title="Excluir" onclick="delWorkout('${w.id}')">🗑</button>`}</div>`}).join('')
    ||'<div class="card empty">Nenhuma ficha ainda.</div>'}
  ${u.role==='personal'?`<button class="fab" onclick="newWorkout()" aria-label="Novo treino">＋</button>`:''}`;
}
window.delWorkout=id=>{if(confirm('Excluir esta ficha?')){DB.workouts=DB.workouts.filter(w=>w.id!==id);save();render();toast('Ficha excluída')}};
window.newWorkout=()=>{builder={name:'',alunoId:myAlunos()[0]?.id||'',items:[]};view='montar';render()};
function vMontar(u){
  const alunos=myAlunos();if(!builder.alunoId&&alunos[0])builder.alunoId=alunos[0].id;
  return `${header(u,'Montar treino','Escolha o aluno e adicione exercícios da biblioteca.')}
  <div class="card">
    <label>Nome da ficha</label><input id="b-name" placeholder="Ex.: Treino A · Peito" value="${esc(builder.name)}" oninput="builder.name=this.value">
    <label>Aluno</label><select id="b-aluno" onchange="builder.alunoId=this.value">
      ${alunos.map(a=>`<option value="${a.id}" ${builder.alunoId===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
  </div>
  <h2>Exercícios (${builder.items.length})</h2>
  ${builder.items.map((i,idx)=>`<div class="builder-row"><div class="builder-top"><div class="nm">${esc(exById(i.exId).name)}</div>
    <button class="icon-btn" onclick="builder.items.splice(${idx},1);render()">✕</button></div>
    <div class="builder-inputs">
    <label>Séries<input type="number" min="1" value="${i.sets}" onchange="builder.items[${idx}].sets=+this.value||1"></label>
    <label>Reps<input value="${esc(i.reps)}" onchange="builder.items[${idx}].reps=this.value"></label>
    <label>Carga kg<input type="number" min="0" step="0.5" value="${i.load}" onchange="builder.items[${idx}].load=+this.value||0"></label>
    <label>Desc. s<input type="number" min="0" step="15" value="${i.rest}" onchange="builder.items[${idx}].rest=+this.value||0"></label>
    </div></div>`).join('')
    ||'<div class="card empty">Nenhum exercício ainda.<br>Toque em “Adicionar” abaixo.</div>'}
  <button class="btn ghost" onclick="go('exercicios')">＋ Adicionar exercício</button>
  <button class="btn lime mt" onclick="saveWorkout()">Salvar ficha</button>`;
}
window.saveWorkout=()=>{const n=$('#b-name'),a=$('#b-aluno');if(n)builder.name=n.value;if(a)builder.alunoId=a.value;
  if(!builder.alunoId){toast('Convide um aluno primeiro');return}
  if(!builder.items.length){toast('Adicione pelo menos um exercício');return}
  DB.workouts.unshift({id:uid(),name:builder.name.trim()||'Treino sem nome',alunoId:builder.alunoId,personalId:session,items:builder.items});
  save();view='treinos';render();toast('Ficha salva e enviada ao aluno ✓');
};

/* ---------- Biblioteca ---------- */
function vExercicios(u){
  const groups=['Todos',...new Set(allExercises().map(e=>e.group))];
  const list=allExercises().filter(e=>(libFilter==='Todos'||e.group===libFilter)&&e.name.toLowerCase().includes(libSearch.toLowerCase()));
  return `${header(u,'Exercícios',allExercises().length+' exercícios · toque na imagem para ver a animação.')}
  <div class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
  <input placeholder="Buscar exercício…" value="${esc(libSearch)}" oninput="libSearch=this.value;render();const i=document.querySelector('.search input');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></div>
  <div class="chips">${groups.map(g=>`<button class="chip ${libFilter===g?'on':''}" onclick="libFilter='${g}';render()">${g}</button>`).join('')}</div>
  ${list.map(e=>`<div class="item">${exThumb(e,'small')}
    <div class="grow"><h3>${esc(e.name)}</h3><small>${esc(e.group)} · ${esc(e.equip)}</small></div>
    ${u.role==='personal'?`<button class="btn small ${builder.items.some(i=>i.exId===e.id)?'ghost':'lime'}" onclick="addToBuilder('${e.id}')">${builder.items.some(i=>i.exId===e.id)?'✓ Na ficha':'＋ Ficha'}</button>`:''}
  </div>`).join('')||'<div class="card empty">Nada encontrado.</div>'}
  ${u.role==='personal'?`<div class="card"><h3>Exercício próprio</h3>
    <label>Nome</label><input id="ce-name" placeholder="Ex.: Puxada com corda">
    <div class="row"><div><label>Grupo</label><select id="ce-group">${groups.slice(1).map(g=>`<option>${g}</option>`).join('')}</select></div>
    <div><label>Equipamento</label><input id="ce-equip" placeholder="Polia"></div></div>
    <button class="btn ghost mt" onclick="addCustom()">Adicionar à biblioteca</button></div>
  ${builder.items.length?`<button class="btn lime" onclick="go('montar')">Ver ficha (${builder.items.length}) →</button>`:''}`:''}`;
}
window.addToBuilder=id=>{
  if(builder.items.some(i=>i.exId===id)){builder.items=builder.items.filter(i=>i.exId!==id)}
  else builder.items.push({exId:id,sets:3,reps:'12',load:20,rest:60});
  render();
};
window.addCustom=()=>{
  const name=$('#ce-name').value.trim();if(!name){toast('Dê um nome ao exercício');return}
  DB.customExercises.push({id:uid(),name,group:$('#ce-group').value,equip:$('#ce-equip').value.trim()||'Livre'});
  save();render();toast('Exercício adicionado ✓');
};

/* ---------- Execução ---------- */
window.startExec=id=>{
  const w=DB.workouts.find(x=>x.id===id);if(!w)return;
  exec={workout:w,started:Date.now(),done:{},loads:{}};
  w.items.forEach((i,ii)=>{exec.loads[ii]=i.load});
  view='executar';render();
};
function vExecutar(u){
  if(!exec)return vTreinos(u);
  const w=exec.workout;
  const total=w.items.reduce((s,i)=>s+i.sets,0);
  const done=Object.values(exec.done).filter(Boolean).length;
  return `${header(u,esc(w.name),'Marque cada série e ajuste a carga.')}
  <div class="start-bar"><div class="row" style="align-items:center"><div><small style="opacity:.8;font-weight:800">TEMPO DE TREINO</small><div class="elapsed" id="elapsed">0m 00s</div></div>
  <span class="pill" style="flex:0">● Em andamento</span></div></div>
  <div class="card"><div class="row" style="align-items:center"><b>${done} de ${total} séries</b><span class="pill" style="flex:0">${Math.round(done/total*100)}%</span></div>
  <div class="progress mt"><i style="width:${done/total*100}%"></i></div></div>
  ${w.items.map((i,ii)=>`<div class="card"><div style="display:flex;gap:13px;align-items:center">${exThumb(exById(i.exId))}
    <div><h3>${ii+1}. ${esc(exById(i.exId).name)}</h3>
    <p class="sub" style="margin:4px 0 0">Séries: ${i.sets}×${esc(i.reps)}<br>Carga: ${exec.loads[ii]}kg · Intervalo: ${i.rest}s</p></div></div>
    ${Array.from({length:i.sets},(_,s)=>{const k=ii+'-'+s;return `<div class="set-row">
      <button class="check ${exec.done[k]?'done':''}" onclick="toggleSet('${k}',${i.rest})">${exec.done[k]?'✓':''}</button>
      <div class="grow" style="flex:1"><b>Série ${s+1}</b><br><small style="color:var(--muted)">${esc(i.reps)} repetições</small></div>
      <input type="number" step="0.5" min="0" value="${exec.loads[ii]}" onchange="exec.loads[${ii}]=+this.value||0" aria-label="Carga em kg"><span>kg</span>
    </div>`}).join('')}</div>`).join('')}
  <div class="card center"><h3>⏱ Descanso</h3><div class="timer" id="timer">0:00</div>
    <div class="row"><button class="btn ghost" onclick="startTimer(60)">1 min</button>
    <button class="btn ghost" onclick="startTimer(90)">1:30</button>
    <button class="btn ghost" onclick="startTimer(0)">Parar</button></div></div>
  <button class="btn lime" onclick="finishExec()">✓ Finalizar treino</button>`;
}
window.toggleSet=(k,rest)=>{
  exec.done[k]=!exec.done[k];render();
  if(exec.done[k]&&rest>0)startTimer(rest);
};
window.startTimer=sec=>{
  clearInterval(timerInt);timerLeft=sec;
  const draw=()=>{const el=$('#timer');if(el)el.textContent=Math.floor(timerLeft/60)+':'+String(timerLeft%60).padStart(2,'0')};
  draw();if(sec<=0)return;
  timerInt=setInterval(()=>{timerLeft--;draw();
    if(timerLeft<=0){clearInterval(timerInt);toast('Descanso acabou. Bora! 💪');try{navigator.vibrate&&navigator.vibrate(300)}catch(e){}}},1000);
};
window.finishExec=()=>{
  const w=exec.workout;
  const volume=w.items.reduce((s,i,ii)=>s+i.sets*(parseInt(i.reps)||10)*(exec.loads[ii]||0),0);
  const loads={};w.items.forEach((i,ii)=>loads[exById(i.exId).name]=exec.loads[ii]);
  DB.history.push({id:uid(),alunoId:session,workoutName:w.name,date:today(),
    minutes:Math.max(1,Math.round((Date.now()-exec.started)/60000)),volume,loads});
  save();exec=null;view='progresso';render();toast('Treino registrado. Parabéns! 🎉');
};

/* ---------- Progresso / medidas ---------- */
function chart(points,label){
  if(points.length<2)return '<p class="sub">Registre mais vezes para ver o gráfico.</p>';
  const vals=points.map(p=>p.v),min=Math.min(...vals),max=Math.max(...vals),rg=(max-min)||1;
  const pts=points.map((p,i)=>`${20+i*(300/(points.length-1))},${105-((p.v-min)/rg)*80}`).join(' ');
  return `<svg class="chart" viewBox="0 0 340 130" role="img" aria-label="${label}">
    <polyline points="${pts}" fill="none" stroke="#ff7a00" stroke-width="3.5" stroke-linecap="round"/>
    ${points.map((p,i)=>`<circle cx="${20+i*(300/(points.length-1))}" cy="${105-((p.v-min)/rg)*80}" r="5" fill="#ffb020" stroke="#1a0d00" stroke-width="2"/>`).join('')}
    <text x="20" y="126" font-size="12" fill="#6b7d76">${fmtDate(points[0].d)}</text>
    <text x="270" y="126" font-size="12" fill="#6b7d76">${fmtDate(points[points.length-1].d)}</text></svg>`;
}
function vProgresso(u){
  const alunoId=u.role==='aluno'?u.id:(myAlunos()[0]?.id||'');
  const hist=DB.history.filter(h=>h.alunoId===alunoId);
  const meas=DB.measures.filter(m=>m.alunoId===alunoId);
  const lastM=meas[meas.length-1];
  return `${header(u,'Progresso',u.role==='personal'?'Evolução do primeiro aluno (demonstração).':'Sua evolução, treino a treino.')}
  <div class="grid2">
    <div class="stat"><b>${hist.length}</b><span>Treinos feitos</span></div>
    <div class="stat"><b>${lastM?lastM.weight+' kg':'—'}</b><span>Peso atual</span></div>
  </div>
  <div class="card mt"><h3>⚖ Peso</h3>${chart(meas.map(m=>({d:m.date,v:m.weight})),'Gráfico de peso')}</div>
  <div class="card"><h3>🏋 Volume por treino</h3>${chart(hist.map(h=>({d:h.date,v:h.volume})),'Gráfico de volume')}</div>
  <h2>Histórico</h2>
  ${[...hist].reverse().map(h=>`<div class="item"><div class="avatar teal">✓</div>
    <div class="grow"><h3>${esc(h.workoutName)}</h3><small>${fmtDate(h.date)} · ${h.minutes} min · volume ${Number(h.volume).toLocaleString('pt-BR')} kg</small></div></div>`).join('')
    ||'<div class="card empty">Nenhum treino registrado ainda.</div>'}
  <button class="btn ghost" onclick="go('medidas')">＋ Registrar medidas</button>`;
}
function vMedidas(u){
  const alunoId=u.role==='aluno'?u.id:(myAlunos()[0]?.id||'');
  const meas=DB.measures.filter(m=>m.alunoId===alunoId);
  return `${header(u,'Avaliação e medidas','Peso, cintura e braço ao longo do tempo.')}
  <div class="card"><h3>Nova medida</h3>
    <div class="row"><div><label>Peso (kg)</label><input id="md-weight" type="number" step="0.1" placeholder="86,0"></div>
    <div><label>Cintura (cm)</label><input id="md-waist" type="number" step="0.5" placeholder="99"></div>
    <div><label>Braço (cm)</label><input id="md-arm" type="number" step="0.5" placeholder="36"></div></div>
    <button class="btn lime mt" onclick="saveMeasure('${alunoId}')">Salvar medida</button></div>
  ${[...meas].reverse().map(m=>`<div class="item"><div class="avatar">⚖</div><div class="grow">
    <h3>${m.weight} kg</h3><small>${fmtDate(m.date)} · cintura ${m.waist||'—'} cm · braço ${m.arm||'—'} cm</small></div></div>`).join('')
    ||'<div class="card empty">Sem medidas ainda.</div>'}`;
}
window.saveMeasure=alunoId=>{
  const weight=parseFloat(($('#md-weight').value||'').replace(',','.'));
  if(!weight){toast('Informe o peso');return}
  DB.measures.push({id:uid(),alunoId,date:today(),weight,
    waist:parseFloat($('#md-waist').value)||'',arm:parseFloat($('#md-arm').value)||''});
  save();render();toast('Medida salva ✓');
};

/* ---------- Alunos / chat / financeiro / mais ---------- */
function vAlunos(u){
  const alunos=myAlunos();
  return `${header(u,'Meus alunos','Toque para conversar ou monte uma ficha.')}
  ${alunos.map(a=>{const h=DB.history.filter(x=>x.alunoId===a.id);return `<div class="item">
    <div class="avatar">${esc(a.name[0])}</div><div class="grow"><h3>${esc(a.name)}</h3>
    <small>${esc(a.goal||'')} · ${h.length} treinos feitos</small></div>
    <button class="btn small ghost" onclick="go('chat')">💬</button></div>`}).join('')
    ||'<div class="card empty">Nenhum aluno ainda.</div>'}
  <button class="btn lime" onclick="invite()">＋ Convidar aluno por link</button>`;
}
function vChat(u){
  const other=u.role==='personal'?myAlunos()[0]:DB.users.find(x=>x.id===u.personalId);
  if(!other)return header(u,'Mensagens','')+'<div class="card empty">Nenhum contato ainda.</div>';
  const msgs=DB.messages.filter(m=>(m.from===u.id&&m.to===other.id)||(m.from===other.id&&m.to===u.id));
  return `${header(u,'💬 '+esc(other.name),'Avisos e conversa rápida.')}
  ${msgs.map(m=>`<div class="msg ${m.from===u.id?'me':''}">${esc(m.text)}
    <small>${new Date(m.at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div>`).join('')}
  <div class="chatbox"><input id="chat-in" placeholder="Escrever mensagem…" onkeydown="if(event.key==='Enter')sendMsg('${other.id}')">
  <button onclick="sendMsg('${other.id}')" aria-label="Enviar">➤</button></div>`;
}
window.sendMsg=to=>{
  const t=$('#chat-in').value.trim();if(!t)return;
  DB.messages.push({id:uid(),from:session,to,text:t,at:Date.now()});save();render();
};
function vFinanceiro(u){
  const list=u.role==='personal'
    ?DB.charges.filter(c=>myAlunos().some(a=>a.id===c.alunoId))
    :DB.charges.filter(c=>c.alunoId===u.id);
  const open=list.filter(c=>!c.paid).reduce((s,c)=>s+c.value,0);
  const tag=c=>c.paid?'<span class="tag ok">Pago</span>':(c.due<today()?'<span class="tag late">Vencido</span>':'<span class="tag wait">A vencer</span>');
  return `${header(u,'Financeiro',u.role==='personal'?'Mensalidades dos alunos.':'Suas mensalidades.')}
  <div class="hero"><span class="pill">${u.role==='personal'?'A receber':'Em aberto'}</span>
    <h1 class="mt">${money(open)}</h1><p class="sub">Pagamento por Pix (demonstração)</p></div>
  ${list.map(c=>{const a=DB.users.find(x=>x.id===c.alunoId);return `<div class="item">
    <div class="avatar teal">$</div><div class="grow"><h3>${esc(c.desc)}</h3>
    <small>${u.role==='personal'?esc(a?.name||'')+' · ':''}vence ${fmtDate(c.due)}</small></div>
    <div style="text-align:right"><div class="money">${money(c.value)}</div>${tag(c)}
    ${!c.paid?`<br><button class="link mt" onclick="payCharge('${c.id}')">${u.role==='personal'?'Marcar pago':'Pagar Pix'}</button>`:''}</div></div>`}).join('')
    ||'<div class="card empty">Nenhuma cobrança.</div>'}
  ${u.role==='personal'?`<div class="card"><h3>Nova cobrança</h3>
    <label>Aluno</label><select id="fc-aluno">${myAlunos().map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select>
    <div class="row"><div><label>Valor (R$)</label><input id="fc-value" type="number" placeholder="150"></div>
    <div><label>Vencimento</label><input id="fc-due" type="date"></div></div>
    <button class="btn lime mt" onclick="addCharge()">Criar cobrança</button></div>`:''}`;
}
window.payCharge=id=>{const c=DB.charges.find(x=>x.id===id);if(c){c.paid=true;save();render();toast('Pagamento registrado ✓')}};
window.addCharge=()=>{
  const value=parseFloat($('#fc-value').value),due=$('#fc-due').value;
  if(!value||!due){toast('Informe valor e vencimento');return}
  DB.charges.push({id:uid(),alunoId:$('#fc-aluno').value,desc:'Mensalidade',value,due,paid:false});
  save();render();toast('Cobrança criada ✓');
};
function vMais(u){
  return `${header(u,esc(u.name),esc(u.email))}
  ${u.role==='personal'?`<button class="item" onclick="go('alunos')"><div class="avatar">👥</div><div class="grow"><h3>Meus alunos</h3><small>Convidar e acompanhar</small></div><span>›</span></button>`:''}
  <button class="item" onclick="go('medidas')"><div class="avatar">⚖</div><div class="grow"><h3>Avaliação e medidas</h3><small>Peso, cintura e braço</small></div><span>›</span></button>
  <button class="item" onclick="go('chat')"><div class="avatar teal">💬</div><div class="grow"><h3>Mensagens</h3><small>${u.role==='personal'?'Falar com aluno':'Falar com seu personal'}</small></div><span>›</span></button>
  <button class="item" onclick="go('financeiro')"><div class="avatar teal">$</div><div class="grow"><h3>Financeiro</h3><small>Mensalidades e Pix</small></div><span>›</span></button>
  <button class="item" onclick="installApp()"><div class="avatar">⬇</div><div class="grow"><h3>Instalar o DiFit</h3><small>Adicionar à tela inicial</small></div><span>›</span></button>
  <div class="demo">Versão de demonstração: os dados ficam neste aparelho. Na versão final, contas e treinos ficam salvos na nuvem, com senha protegida.</div>
  <button class="item" onclick="toggleTheme()"><div class="avatar">${theme==='dark'?'☀':'☾'}</div><div class="grow"><h3>Tema ${theme==='dark'?'claro':'escuro'}</h3><small>Liquid glass nos dois</small></div><span>›</span></button>
  <div class="demo">Animações dos exercícios: Exercise data by <a href="https://repdb.co" rel="nofollow" target="_blank" style="color:var(--accent);font-weight:600">RepDB (repdb.co)</a></div>
  <button class="btn danger mt" onclick="logout()">Sair da conta</button>`;
}
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.installApp=async()=>{
  if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null}
  else toast('No navegador: menu ⋮ → “Adicionar à tela inicial”');
};

if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}
render();
