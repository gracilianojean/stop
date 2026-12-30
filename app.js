'use strict';
/* Stop — cada jogador é uma letra. Site + APK iguais ao espaço aprovado.
   Solo offline; sala por código via mensagens (ntfy.sh), sem login. */
const CATEGORIES=['Nome','País','Cidade','Animal','Comida','Fruta','Filme/Série','Música','Objeto','Profissão','Marca','Cor','Esporte','Personagem','Verbo'];
const POOL='ABCDEFGHIJLMNOPRSTUV';
const ROUND_SECONDS=180;
const PLAYER_COLORS=['#6D28D9','#D6336C','#0F766E','#2563EB','#0891B2','#C026D3','#65A30D','#7C3AED'];
const BOT={
'Nome':'Ana|Bruno|Carla|Diego|Elena|Felipe|Gabriela|Hugo|Igor|Júlia|Lucas|Maria|Nicolas|Olívia|Pedro|Rafael|Sofia|Tiago|Valentina|Vitor',
'País':'Argentina|Brasil|Chile|Dinamarca|Espanha|França|Grécia|Holanda|Itália|Japão|Líbano|México|Noruega|Omã|Portugal|Rússia|Suécia|Turquia|Uruguai|Venezuela',
'Cidade':'Aracaju|Belém|Candeias|Dourados|Esteio|Fortaleza|Goiânia|Hortolândia|Itabuna|João Pessoa|Londrina|Maceió|Natal|Olinda|Petrolina|Recife|Salvador|Teresina|Uberlândia|Vitória',
'Animal':'Abelha|Baleia|Cachorro|Dromedário|Elefante|Formiga|Gato|Hipopótamo|Iguana|Jacaré|Leão|Macaco|Naja|Onça|Pato|Raposa|Sapo|Tigre|Urso|Vaca',
'Comida':'Arroz|Bolo|Coxinha|Doce de leite|Empada|Feijoada|Goiabada|Hambúrguer|Iogurte|Jujuba|Lasanha|Moqueca|Nhoque|Omelete|Pastel|Risoto|Sushi|Tapioca|Uva-passa|Vatapá',
'Fruta':'Abacaxi|Banana|Caju|Damasco||Figo|Goiaba||Imbu|Jaca|Laranja|Maçã|Nectarina|Oliva|Pera|Romã|Siriguela|Tangerina|Uva|',
'Filme/Série':'Avatar|Breaking Bad|Cidade de Deus|Duna|Encanto|Friends|Gladiador|Harry Potter|Interestelar|Jumanji|Loki|Matrix|Naruto|Os Incríveis|Procurando Nemo|Ratatouille|Shrek|Titanic|Up|Vingadores',
'Música':'Aquarela|Beat It|Cheia de Manias|Deixa a Vida Me Levar|Evidências|Faroeste Caboclo|Garota de Ipanema|Hey Jude|I Will Survive|Jorge Maravilha|Luz do Sol|Mas Que Nada|Não Quero Dinheiro|O Bêbado e a Equilibrista|País e Filhos|Roda Viva|Sina|Trem Bala|Um Dia de Domingo|Vilarejo',
'Objeto':'Abajur|Bola|Cadeira|Dado|Espelho|Faca|Garrafa|Helicóptero|Ímã|Janela|Livro|Mesa|Navio|Óculos|Panela|Rádio|Sofá|Tesoura|Umidificador|Vaso',
'Profissão':'Advogado|Bombeiro|Carpinteiro|Dentista|Engenheiro|Farmacêutico|Garçom|Historiador|Ilustrador|Jornalista|Leiteiro|Médico|Nutricionista|Oftalmologista|Professor|Radialista|Soldador|Técnico|Urologista|Veterinário',
'Marca':'Adidas|Brahma|Coca-Cola|Dell|Electrolux|Fiat|Google|Havaianas|Itaipava|Jeep|LG|Motorola|Nestlé|O Boticário|Philips|Renner|Samsung|Tramontina|Unilever|Vivo',
'Cor':'Azul|Branco|Cinza|Dourado|Esmeralda|Fúcsia|Grafite||Índigo|Jade|Lilás|Marrom|Nude|Oliva|Prata|Rosa|Salmão|Turquesa|Ultravioleta|Vermelho',
'Esporte':'Atletismo|Basquete|Ciclismo|Dardos|Escalada|Futebol|Ginástica|Handebol|Iatismo|Judô|Luta livre|Maratona|Natação|Orientação|Patinação|Rugby|Surfe|Tênis|Ultimate frisbee|Vôlei',
'Personagem':'Alice|Batman|Cinderela|Dumbo|Elsa|Frodo|Goku|Hulk|Indiana Jones|Jack Sparrow|Luke Skywalker|Mickey|Naruto|Olaf|Pikachu|Rapunzel|Superman|Tarzan|Úrsula|Vegeta',
'Verbo':'Amar|Brincar|Correr|Dançar|Estudar|Falar|Ganhar|Habitar|Imaginar|Jogar|Ler|Morar|Nadar|Olhar|Pular|Rir|Sorrir|Trabalhar|Usar|Viver'};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const valid=(ans,letter)=>{const n=norm(ans);return n.length>=2&&n[0]===norm(letter);};
const filledCount=a=>a.filter(x=>norm(x).length>=2).length;
function textOn(hex){const n=parseInt(hex.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;return (0.299*r+0.587*g+0.114*b)/255>0.55?'#123038':'#fff';}
function tile(letter,color,size,extra=''){return `<span class="tile ${extra}" style="width:${size}px;height:${size}px;background:${color};color:${textOn(color)};font-size:${Math.round(size*0.56)}px">${esc(letter)}</span>`;}
function emptyTile(size){return `<span class="tile empty" style="width:${size}px;height:${size}px;font-size:${Math.round(size*0.56)}px">?</span>`;}
const ICON={
play:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5M16 5.2a3.5 3.5 0 0 1 0 6.3M18.5 15.4c1.6.7 2.7 2.2 3.1 4.6"/></svg>',
bluetooth:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 7 10 10-5 5V2l5 5L7 17"/></svg>',
search:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
timer:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M10 2h4M12 6v6l4 2"/><circle cx="12" cy="14" r="8"/></svg>',
check:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>',
zap:'<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5z"/></svg>',
back:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6-7-7 7 7 7"/></svg>',
logout:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
rotate:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 2.6-6.4M3 4v5h5"/></svg>',
trophy:'<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4a1 1 0 0 0-1 1c0 2.2 1.8 4 4 4M17 6h3a1 1 0 0 1 1 1c0 2.2-1.8 4-4 4"/></svg>',
crown:'<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="m3 18 1.5-9L9 13l3-7 3 7 4.5-4L21 18zM4 20h16v1.5H4z"/></svg>'};

/* estado local */
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
let myLetter=store.get('stop-my-letter',null);
let myColor=store.get('stop-my-color',PLAYER_COLORS[0]);
let playerCount=store.get('stop-player-count',2);
let totalRounds=5;
let myId=store.get('stop-player-id',null);
if(!myId){myId=(crypto.randomUUID?crypto.randomUUID():'id-'+Date.now()+'-'+Math.random().toString(36).slice(2));store.set('stop-player-id',myId);}
let view='home'; /* home | game | room */
let btState=navigator.bluetooth?'ready':'unavailable';
let btMsg=''; let homeError=''; let roomBusy='';

/* partida (solo ou sala) */
let game=null; /* {mode,players:[{id,letter,color,score,bot}],round,totalRounds,letter,usedLetters,answers:{id:[]},phase,stopperId,points:{id:[]},roundStartedAt,botPlan} */
let myAnswers=Array(15).fill('');
let timerInt=null, rouletteDoneFor=-1;

function scoreRound(players,answers,letter){
  const points={};
  players.forEach(p=>points[p.id]=Array(15).fill(0));
  CATEGORIES.forEach((c,i)=>{
    const seen={};
    players.forEach(p=>{const a=(answers[p.id]||[])[i];if(valid(a,letter))seen[norm(a)]=(seen[norm(a)]||0)+1;});
    players.forEach(p=>{const a=(answers[p.id]||[])[i];if(valid(a,letter))points[p.id][i]=seen[norm(a)]>1?5:10;});
  });
  return points;
}
function pickLetter(used){const left=[...POOL].filter(l=>!used.includes(l));const src=left.length?left:[...POOL];return src[Math.floor(Math.random()*src.length)];}

/* ---------- HOME ---------- */
function renderHome(){
  view='home';stopTimer();closeRoomConn(false);
  const app=$('#app');app.className='wrap';
  const marquee=CATEGORIES.map(c=>c.toUpperCase()).join(' ✦ ')+' ✦ STOP! ✦ ';
  const savedRoom=store.get('stop-room-code',null);
  app.innerHTML=`
  <h1 class="poster rise" aria-label="Stop — cada jogador é uma letra">STOP</h1>
  <div class="marquee" aria-hidden="true"><span class="marquee-track">${esc(marquee)}${esc(marquee)}</span></div>
  <p class="subtitle rise">Cada jogador é uma letra. Sorteia a letra, preenche os 15 temas correndo e grita STOP antes dos outros.</p>
  <div class="chips rise">
    <span class="chip lav">resposta só sua · 10</span><span class="chip mint">repetida · 5</span>
    <span class="chip cream">vazia ou fora da letra · 0</span><span class="chip rose">${ICON.timer} 3 min por rodada</span>
  </div>
  <section class="card rise" id="escolha-letra" style="animation-delay:80ms">
    <div class="row">${myLetter?tile(myLetter,myColor,60):emptyTile(60)}
      <div><h2>${myLetter?'Você é a letra '+esc(myLetter):'Escolha sua letra'}</h2>
      <div class="small dim">${myLetter?'Escolhe a letra e a cor do teu carimbo.':'Nenhuma letra escolhida ainda: toca numa, ela é você no jogo.'}</div></div>
    </div>
    <div class="letters">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l,i)=>{
      const sel=l===myLetter;
      return `<button class="letter-btn${sel?' sel':''}" data-letter="${l}" aria-pressed="${sel}" style="animation-delay:${i*18}ms;${sel?`background:${myColor};color:${textOn(myColor)}`:''}">${l}</button>`;}).join('')}
    </div>
    <div class="colors">${PLAYER_COLORS.map(c=>`<button class="color-btn${c===myColor?' sel':''}" data-color="${c}" aria-label="Cor ${c}" style="background:${c}"></button>`).join('')}</div>
  </section>
  <section class="rise" style="display:flex;flex-direction:column;gap:.875rem;padding:0 .25rem;animation-delay:140ms">
    <div class="seg"><span class="seg-label">Jogadores</span>${[2,3,4,5].map(n=>`<button class="seg-btn${n===playerCount?' sel':''}" data-players="${n}" ${n===2?'aria-label="Jogar de 2, você contra 1 letra"':''}>${n}</button>`).join('')}</div>
    <div class="seg"><span class="seg-label">Rodadas</span>${[3,5,10].map(n=>`<button class="seg-btn${n===totalRounds?' sel':''}" data-rounds="${n}">${n}</button>`).join('')}</div>
    <button class="btn primary wide" id="play">${ICON.play} ${!myLetter?'Escolha sua letra pra jogar':playerCount===2?'Jogar de 2 agora':`Jogar agora contra ${playerCount-1} letras`}</button>
    ${savedRoom?`<button class="btn wide" id="continue-room">${ICON.users} Continuar na sala ${esc(savedRoom)}</button>`:''}
  </section>
  <section class="card rise" style="animation-delay:200ms">
    <div class="row"><span class="iconbox" style="background:var(--accent);transform:rotate(3deg)">${ICON.users}</span>
      <div><h2 style="font-size:18px">Sala com amigos</h2>
      <div class="small dim">Pra jogar de 2 com outra pessoa: cria a sala e passa o código de 4 letras pra ela. Quando ela entrar, vocês já podem começar.</div></div>
    </div>
    <button class="btn violet wide" id="create-room" style="margin-top:1rem;padding:.875rem" ${roomBusy?'disabled':''}>${ICON.plus} ${roomBusy==='create'?'Criando sala…':'Criar sala'}</button>
    <form id="join-form" class="row" style="margin-top:.75rem">
      <input class="code-input" id="code" placeholder="CÓDIGO" maxlength="4" autocomplete="off" autocapitalize="characters">
      <button class="btn ink" type="submit" ${roomBusy?'disabled':''}>${roomBusy==='join'?'Entrando…':'Entrar'}</button>
    </form>
    ${homeError?`<p class="error" style="margin:.75rem 0 0">${esc(homeError)}</p>`:''}
  </section>
  <section class="card rise" style="animation-delay:260ms">
    <div class="row"><span class="iconbox" style="background:var(--violet);transform:rotate(-3deg)">${ICON.bluetooth}</span>
      <div><h2 style="font-size:18px">Perto de você</h2>
      <div class="small dim">${btState==='ready'
        ?'Dá pra procurar aparelhos por perto, mas o navegador não deixa um celular virar servidor Bluetooth de outro. A partida com quem tá do lado rola pelo código da sala.'
        :'Neste navegador o Bluetooth não é liberado pra páginas (no iPhone, nunca) — e mesmo onde é, um celular não vira servidor Bluetooth de outro pelo navegador. Por isso a partida com quem tá do lado é pelo código da sala.'}</div></div>
    </div>
    <button class="btn wide" id="bt" style="margin-top:1rem;padding:.8rem">${ICON.search} Procurar aparelhos por Bluetooth</button>
    ${btMsg?`<p class="small" style="margin:.75rem 0 0;font-weight:600">${esc(btMsg)}</p>`:''}
  </section>
  <button class="apoie" id="apoie"><span class="heart">♥</span> Apoie o projeto</button>
  <p class="footer-note">Temas: ${CATEGORIES.join(' · ')} — 3 minutos por rodada, ou até alguém gritar STOP.<br>Grátis, sem login. v1.0</p>`;
  app.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>{myLetter=b.dataset.letter;store.set('stop-my-letter',myLetter);renderHome();});
  app.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{myColor=b.dataset.color;store.set('stop-my-color',myColor);renderHome();});
  app.querySelectorAll('[data-players]').forEach(b=>b.onclick=()=>{playerCount=+b.dataset.players;store.set('stop-player-count',playerCount);renderHome();});
  app.querySelectorAll('[data-rounds]').forEach(b=>b.onclick=()=>{totalRounds=+b.dataset.rounds;renderHome();});
  $('#play').onclick=()=>{if(!myLetter){$('#escolha-letra').scrollIntoView({behavior:'smooth'});return;}startSolo();};
  const cont=$('#continue-room');if(cont)cont.onclick=()=>{if(!myLetter){$('#escolha-letra').scrollIntoView({behavior:'smooth'});return;}joinRoom(store.get('stop-room-code',null),true);};
  $('#create-room').onclick=()=>{if(!myLetter){$('#escolha-letra').scrollIntoView({behavior:'smooth'});return;}createRoom();};
  $('#join-form').onsubmit=e=>{e.preventDefault();const code=$('#code').value.toUpperCase().replace(/[^A-Z]/g,'');
    if(!myLetter){$('#escolha-letra').scrollIntoView({behavior:'smooth'});return;}
    if(code.length!==4){homeError='O código tem 4 letras.';renderHome();return;}
    joinRoom(code,false);};
  $('#code').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);};
  $('#bt').onclick=searchBluetooth;
  $('#apoie').onclick=openApoie;
  window.scrollTo(0,0);
}
async function searchBluetooth(){
  if(!navigator.bluetooth){btMsg='Este aparelho/navegador não libera Bluetooth pra páginas. Usa o código da sala aqui em cima.';renderHome();return;}
  try{const d=await navigator.bluetooth.requestDevice({acceptAllDevices:true});
    btMsg=`Achei “${d.name||'um aparelho'}” por perto. O navegador não deixa um celular virar servidor Bluetooth de outro, então a partida rola pelo código da sala — funciona igual com todo mundo do lado.`;
  }catch(e){btMsg='Nenhum aparelho escolhido. Sem problema: cria a sala e passa o código pra quem tá do lado.';}
  renderHome();
}
function openApoie(){
  const p=window.STOP_PIX;
  $('#modal').innerHTML=`<div class="modal-back" id="apoie-back"><div class="modal-card">
    <h2><span style="color:var(--accent)">♥</span> Apoie o projeto</h2>
    <p class="small dim">O Stop é grátis pra todo mundo. Se quiser apoiar, manda um Pix de qualquer valor:</p>
    <div class="qr"><svg viewBox="-4 -4 ${p.qrSize+8} ${p.qrSize+8}" role="img" aria-label="QR Pix"><rect x="-4" y="-4" width="${p.qrSize+8}" height="${p.qrSize+8}" fill="#fff"/><path d="${p.qrPath}" fill="#123038"/></svg></div>
    <p class="pix-key">${esc(p.key)}</p>
    <div class="row" style="justify-content:center">
      <button class="btn violet" id="copy-pix">Copiar chave</button>
      <button class="btn" id="close-apoie">Fechar</button>
    </div></div></div>`;
  $('#close-apoie').onclick=()=>$('#modal').innerHTML='';
  $('#apoie-back').onclick=e=>{if(e.target.id==='apoie-back')$('#modal').innerHTML='';};
  $('#copy-pix').onclick=async e=>{try{await navigator.clipboard.writeText(p.key);e.target.textContent='Copiado!';}catch(err){e.target.textContent='Copia a chave acima';}};
}

/* ---------- SOLO ---------- */
function startSolo(){
  const used=[myLetter];const players=[{id:myId,letter:myLetter,color:myColor,score:0}];
  const colors=PLAYER_COLORS.filter(c=>c!==myColor);
  for(let i=1;i<playerCount;i++){
    let l;do{l=POOL[Math.floor(Math.random()*POOL.length)];}while(used.includes(l));
    used.push(l);players.push({id:'bot'+i,letter:l,color:colors[(i-1)%colors.length],score:0,bot:true});
  }
  game={mode:'solo',players,round:0,totalRounds,usedLetters:[],phase:'lobby'};
  nextRound();
}
function botPlanFor(letter){
  const idx=POOL.indexOf(letter);
  return game.players.filter(p=>p.bot).map(p=>{
    const speed=[0.85,1,1.2,0.7][Math.floor(Math.random()*4)];
    let t=4+Math.random()*6;const answers=Array(15).fill('');const times=Array(15).fill(Infinity);
    const order=CATEGORIES.map((c,i)=>i).sort(()=>Math.random()-0.5);
    order.forEach(i=>{
      const opts=(BOT[CATEGORIES[i]]||'').split('|')[idx]||'';
      if(opts&&Math.random()>0.14){answers[i]=opts;times[i]=t;}
      t+=(4+Math.random()*9)/speed;
    });
    return {id:p.id,answers,times};
  });
}
function nextRound(){
  game.round++;game.letter=pickLetter(game.usedLetters);game.usedLetters.push(game.letter);
  game.phase='playing';game.stopperId=null;game.points=null;
  game.answers={};game.players.forEach(p=>game.answers[p.id]=Array(15).fill(''));
  myAnswers=Array(15).fill('');
  game.roundStartedAt=Date.now();
  if(game.mode==='solo')game.botPlan=botPlanFor(game.letter);
  rouletteDoneFor=-1;
  renderGame(true);
}
function botFilledAt(plan,elapsed){return plan.times.filter(t=>t<=elapsed).length;}
function finishRound(stopperId){
  if(!game||game.phase!=='playing')return;
  if(game.mode==='solo'){
    const elapsed=(Date.now()-game.roundStartedAt)/1000;
    game.botPlan.forEach(plan=>{plan.answers.forEach((a,i)=>{if(plan.times[i]<=elapsed)game.answers[plan.id][i]=a;});});
    game.answers[myId]=[...myAnswers];
  }
  game.stopperId=stopperId;
  game.points=scoreRound(game.players,game.answers,game.letter);
  game.players.forEach(p=>p.score+=game.points[p.id].reduce((a,b)=>a+b,0));
  game.phase=game.round>=game.totalRounds?'final':'scoring';
  stopTimer();renderGame(false);
}

/* ---------- SALA (ntfy) ---------- */
let room=null; /* {code,isHost,es,state,answersById} */
function topic(code){return 'stopjogo-'+code.toLowerCase()+'-jean';}
function publish(code,msg){return fetch('https://ntfy.sh/'+topic(code),{method:'POST',body:JSON.stringify(msg)}).catch(()=>{});}
function connectRoom(code,onMsg){
  const es=new EventSource('https://ntfy.sh/'+topic(code)+'/sse');
  es.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.event==='message')onMsg(JSON.parse(d.message));}catch(err){}};
  return es;
}
function closeRoomConn(notify){
  if(room){if(notify)publish(room.code,{t:'leave',from:myId});try{room.es.close();}catch(e){}room=null;}
}
function publicState(){
  const s=room.state;
  return {code:s.code,hostId:s.hostId,phase:s.phase,round:s.round,totalRounds:s.totalRounds,letter:s.letter,
    roundStartedAt:s.roundStartedAt,stopperId:s.stopperId,
    players:s.players.map(p=>({id:p.id,letter:p.letter,color:p.color,score:p.score,filled:filledCount(room.answersById[p.id]||[])})),
    points:s.points,answers:(s.phase==='scoring'||s.phase==='final')?room.answersById:null};
}
function broadcast(){if(room&&room.isHost)publish(room.code,{t:'state',from:myId,state:publicState()});}
async function createRoom(){
  roomBusy='create';homeError='';renderHome();
  for(let attempt=0;attempt<5;attempt++){
    const code=Array.from({length:4},()=>POOL[Math.floor(Math.random()*POOL.length)]).join('');
    const taken=await new Promise(res=>{
      let done=false;const es=connectRoom(code,m=>{if(m.t==='state'&&!done){done=true;es.close();res(true);}});
      setTimeout(()=>{if(!done){done=true;es.close();res(false);}},900);
    });
    if(taken)continue;
    room={code,isHost:true,answersById:{},
      state:{code,hostId:myId,phase:'lobby',round:0,totalRounds,letter:null,roundStartedAt:null,stopperId:null,usedLetters:[],points:null,
        players:[{id:myId,letter:myLetter,color:myColor,score:0}]}};
    room.es=connectRoom(code,hostOnMsg);
    store.set('stop-room-code',code);roomBusy='';
    game={mode:'room'};syncGameFromState(publicState());renderGame(false);broadcast();
    return;
  }
  roomBusy='';homeError='Não consegui criar a sala. Tenta de novo.';renderHome();
}
function hostOnMsg(m){
  if(!room||!room.isHost||m.from===myId)return;
  const s=room.state;
  if(m.t==='join'){
    const existing=s.players.find(p=>p.id===m.from);
    if(existing){existing.letter=m.letter;existing.color=m.color;broadcast();return;}
    if(s.phase!=='lobby'){publish(room.code,{t:'error',to:m.from,msg:'A partida já começou. Espera a próxima sala.'});return;}
    if(s.players.some(p=>p.letter===m.letter)){publish(room.code,{t:'error',to:m.from,msg:`A letra ${m.letter} já tem dono nessa sala.`});return;}
    if(s.players.length>=12){publish(room.code,{t:'error',to:m.from,msg:'Sala cheia (12 letras).'});return;}
    s.players.push({id:m.from,letter:m.letter,color:m.color,score:0});
    broadcast();syncGameFromState(publicState());if(view==='room')renderGame(false);
  }
  else if(m.t==='answers'){room.answersById[m.from]=m.answers;broadcast();}
  else if(m.t==='stop'){
    if(s.phase!=='playing'){publish(room.code,{t:'error',to:m.from,msg:'A rodada já acabou.'});return;}
    room.answersById[m.from]=m.answers;
    if(filledCount(m.answers)<15){publish(room.code,{t:'error',to:m.from,msg:'Preenche tudo antes de gritar STOP.'});return;}
    hostFinish(m.from);
  }
  else if(m.t==='timeup'){if(s.phase==='playing'&&Date.now()-s.roundStartedAt>=ROUND_SECONDS*1000-1500)hostFinish(null);}
  else if(m.t==='leave'){
    s.players=s.players.filter(p=>p.id!==m.from);delete room.answersById[m.from];
    broadcast();syncGameFromState(publicState());if(view==='room')renderGame(false);
  }
}
function hostFinish(stopperId){
  const s=room.state;
  room.answersById[myId]=[...myAnswers];
  s.players.forEach(p=>{if(!room.answersById[p.id])room.answersById[p.id]=Array(15).fill('');});
  s.stopperId=stopperId;
  s.points=scoreRound(s.players,room.answersById,s.letter);
  s.players.forEach(p=>p.score+=s.points[p.id].reduce((a,b)=>a+b,0));
  s.phase=s.round>=s.totalRounds?'final':'scoring';
  broadcast();syncGameFromState(publicState());stopTimer();renderGame(false);
}
function hostStartRound(){
  const s=room.state;
  s.round++;s.letter=pickLetter(s.usedLetters);s.usedLetters.push(s.letter);
  s.phase='playing';s.stopperId=null;s.points=null;s.roundStartedAt=Date.now();
  room.answersById={};myAnswers=Array(15).fill('');rouletteDoneFor=-1;
  broadcast();syncGameFromState(publicState());renderGame(true);
}
async function joinRoom(code,rejoin){
  roomBusy='join';homeError='';renderHome();
  room={code,isHost:false,answersById:{},state:null};
  let settled=false;
  room.es=connectRoom(code,m=>{
    if(m.t==='error'&&m.to===myId){settled=true;roomBusy='';homeError=m.msg;closeRoomConn(false);renderHome();return;}
    if(m.t!=='state')return;
    const st=m.state;
    if(!settled){
      if(!st.players.some(p=>p.id===myId))return; /* ainda não entrei */
      settled=true;roomBusy='';store.set('stop-room-code',code);
      game={mode:'room'};syncGameFromState(st);renderGame(st.phase==='playing');
      return;
    }
    const wasPhase=game?game.phase:null;
    syncGameFromState(st);
    if(view==='room'){
      if(st.phase==='playing'&&wasPhase!=='playing'){myAnswers=Array(15).fill('');rouletteDoneFor=-1;renderGame(true);}
      else if(st.phase!=='playing')renderGame(false);
      else updateStrip();
    }
  });
  const sendJoin=()=>publish(code,{t:'join',from:myId,letter:myLetter,color:myColor});
  sendJoin();const iv=setInterval(()=>{if(settled)clearInterval(iv);else sendJoin();},2000);
  setTimeout(()=>{clearInterval(iv);if(!settled){roomBusy='';homeError=rejoin?'Essa sala não existe mais.':'Sala não encontrada. Confere o código.';closeRoomConn(false);if(rejoin)store.del('stop-room-code');renderHome();}},8000);
}
function syncGameFromState(st){
  game={mode:'room',players:st.players,round:st.round,totalRounds:st.totalRounds,letter:st.letter,
    phase:st.phase,stopperId:st.stopperId,points:st.points,answers:st.answers||{},roundStartedAt:st.roundStartedAt,code:st.code,hostId:st.hostId};
}
let saveDebounce=null;
function sendMyAnswers(){
  if(game.mode!=='room')return;
  clearTimeout(saveDebounce);
  saveDebounce=setTimeout(()=>{
    if(room&&room.isHost){room.answersById[myId]=[...myAnswers];broadcast();}
    else if(room)publish(room.code,{t:'answers',from:myId,answers:myAnswers});
  },700);
}

/* ---------- TELA DO JOGO ---------- */
function stopTimer(){if(timerInt){clearInterval(timerInt);timerInt=null;}}
function playersStrip(showProgress){
  const elapsed=game.phase==='playing'?(Date.now()-game.roundStartedAt)/1000:0;
  return `<div class="players">${game.players.map((p,i)=>{
    let filled=0;
    if(p.id===myId)filled=filledCount(myAnswers);
    else if(game.mode==='solo'&&game.botPlan){const plan=game.botPlan.find(b=>b.id===p.id);filled=plan?botFilledAt(plan,elapsed):0;}
    else filled=p.filled||0;
    return `<div class="player">
      <span style="animation:tile-pop .45s ${i*70}ms both;display:inline-flex">${tile(p.letter,p.color,50)}</span>
      ${p.id===myId?'<span class="you">você</span>':''}
      <span class="pts">${p.score} pts</span>
      ${showProgress?`<span class="pbar"><div style="width:${filled/15*100}%;background:${p.color}"></div></span>`:''}
    </div>`;}).join('')}</div>`;
}
function updateStrip(){const el=$('#strip');if(el)el.innerHTML=playersStrip(true);}
function renderGame(withRoulette){
  view=game.mode==='room'?'room':'game';
  const app=$('#app');app.className='wrap game';
  if(game.phase==='lobby'&&game.mode==='room')return renderLobby();
  if(game.phase==='playing')return renderRound(withRoulette);
  return renderReveal();
}
function topRow(label){
  return `<div class="toprow">
    <button class="btn small-btn" id="leave">${game.mode==='room'?ICON.logout:ICON.back} Sair</button>
    <span class="selo">${label}</span></div>`;
}
function bindLeave(){
  $('#leave').onclick=()=>{
    if(game.mode==='room'){closeRoomConn(true);store.del('stop-room-code');}
    game=null;renderHome();
  };
}
function renderLobby(){
  const app=$('#app');const isHost=room&&room.isHost;const n=game.players.length;
  const status=n===1?'Esperando a outra letra entrar…'
    :n===2?(isHost?'Vocês são 2 — já dá pra jogar! É só começar.':'Esperando o anfitrião começar…')
    :(isHost?`${n} letras na sala. Quando todo mundo chegar, começa!`:'Esperando o anfitrião começar…');
  app.innerHTML=`${topRow('Lobby')}
  <section class="card center-col" style="padding:1.5rem 1.25rem">
    <div class="small dim">Código da sala — passa pra quem tá do lado</div>
    <div class="code-tiles">${[...game.code].map((l,i)=>`<span style="animation:tile-pop .45s ${i*90}ms both;display:inline-flex">${tile(l,PLAYER_COLORS[i],62)}</span>`).join('')}</div>
    <div id="strip">${playersStrip(false)}</div>
    <p class="small dim" style="margin:0">${status}</p>
    ${isHost?`<div class="seg"><span class="seg-label">Rodadas</span>${[3,5,10].map(r=>`<button class="seg-btn${r===game.totalRounds?' sel':''}" data-r="${r}">${r}</button>`).join('')}</div>
    <button class="btn primary wide" id="start">${ICON.play} ${n===1?'Começar mesmo assim':n===2?'Começar de 2':'Começar a partida'}</button>`
    :'<div class="dots"><span></span><span style="animation-delay:.15s"></span><span style="animation-delay:.3s"></span></div>'}
  </section>
  <button class="apoie" id="apoie"><span class="heart">♥</span> Apoie o projeto</button>`;
  bindLeave();$('#apoie').onclick=openApoie;
  if(isHost){
    app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{room.state.totalRounds=+b.dataset.r;totalRounds=+b.dataset.r;broadcast();syncGameFromState(publicState());renderLobby();});
    $('#start').onclick=hostStartRound;
  }
  window.scrollTo(0,0);
}
function renderRound(withRoulette){
  const app=$('#app');
  app.innerHTML=`${topRow(`Rodada ${game.round} de ${game.totalRounds}`)}
  <div>
    <div class="round-head">
      <span class="floaty" style="display:inline-flex">${tile(game.letter,'#6D28D9',68)}</span>
      <div><div class="lbl">Letra da rodada</div><div class="big">TUDO COM ${esc(game.letter)}!</div></div>
    </div>
    <div class="timer">${ICON.timer}<span class="clock" id="clock">3:00</span>
      <div class="tbar"><div id="tfill" style="width:100%"></div></div></div>
  </div>
  <div id="strip">${playersStrip(true)}</div>
  <section class="card fields"><div class="fgrid">
    ${CATEGORIES.map((c,i)=>`<div class="field" style="animation-delay:${i*35}ms">
      <div class="field-head"><label for="f${i}">${esc(c)}</label><span id="mark${i}"></span></div>
      <input id="f${i}" maxlength="60" autocomplete="off" autocapitalize="words" placeholder="${esc(game.letter)}…" value="${esc(myAnswers[i])}">
    </div>`).join('')}
  </div></section>
  <div id="room-error"></div>
  <div class="stopbar"><button class="stop-btn" id="stop" disabled>${ICON.zap} <span id="stop-label">STOP · 0/15</span></button></div>`;
  bindLeave();
  CATEGORIES.forEach((c,i)=>{
    const inp=$('#f'+i);
    inp.oninput=()=>{myAnswers[i]=inp.value;refreshField(i);refreshStop();updateStrip();sendMyAnswers();};
    refreshField(i);
  });
  refreshStop();
  $('#stop').onclick=()=>{
    if(filledCount(myAnswers)<15)return;
    if(game.mode==='solo')finishRound(myId);
    else if(room&&room.isHost){room.answersById[myId]=[...myAnswers];hostFinish(myId);}
    else publish(room.code,{t:'stop',from:myId,answers:myAnswers});
  };
  window.scrollTo(0,0);
  const startClock=()=>{
    stopTimer();
    const tick=()=>{
      if(!game||game.phase!=='playing'){stopTimer();return;}
      const left=Math.max(0,ROUND_SECONDS-(Date.now()-game.roundStartedAt)/1000);
      const clock=$('#clock'),fill=$('#tfill');
      if(clock){const m=Math.floor(left/60),s=Math.floor(left%60);
        clock.textContent=m+':'+String(s).padStart(2,'0');
        clock.classList.toggle('low',left<=15);fill.style.width=(left/ROUND_SECONDS*100)+'%';fill.classList.toggle('low',left<=15);}
      updateStrip();
      if(game.mode==='solo'){
        const elapsed=(Date.now()-game.roundStartedAt)/1000;
        const botDone=game.botPlan.find(plan=>plan.times.every(t=>t<=elapsed)&&plan.answers.every(a=>a));
        if(botDone){finishRound(botDone.id);return;}
      }
      if(left<=0){
        if(game.mode==='solo')finishRound(null);
        else if(room&&room.isHost)hostFinish(null);
        else if(room)publish(room.code,{t:'timeup',from:myId});
      }
    };
    tick();timerInt=setInterval(tick,250);
  };
  if(withRoulette&&rouletteDoneFor!==game.round+game.letter){
    rouletteDoneFor=game.round+game.letter;
    showRoulette(game.letter,()=>{game.roundStartedAt=game.mode==='solo'?Date.now():game.roundStartedAt;startClock();});
  }else startClock();
}
function refreshField(i){
  const inp=$('#f'+i),mark=$('#mark'+i);if(!inp)return;
  const a=myAnswers[i],n=norm(a);
  const ok=valid(a,game.letter),wrong=n.length>=2&&!ok;
  inp.classList.toggle('valid',ok);inp.classList.toggle('wrong',wrong);
  mark.innerHTML=ok?`<span class="ok">${ICON.check}</span>`:wrong?`<span class="warn">começa com ${esc(game.letter)}!</span>`:'';
}
function refreshStop(){
  const n=filledCount(myAnswers),btn=$('#stop');if(!btn)return;
  btn.disabled=n<15;btn.classList.toggle('ready',n>=15);
  $('#stop-label').textContent=n>=15?'STOP!':`STOP · ${n}/15`;
}
function showRoulette(letter,done){
  const ov=$('#overlay');
  ov.innerHTML=`<div class="roulette"><div class="lbl" id="r-lbl">Sorteando a letra</div>
    <span id="r-tile" class="spinning" style="display:inline-flex">${tile('?', '#6D28D9',148)}</span>
    <div id="r-msg" style="font-size:20px;font-weight:700;min-height:28px"></div></div>`;
  let ticks=0;
  const iv=setInterval(()=>{
    ticks++;
    const l=ticks>=18?letter:POOL[Math.floor(Math.random()*POOL.length)];
    $('#r-tile').innerHTML=tile(l,'#6D28D9',148);
    if(ticks>=18){
      clearInterval(iv);
      $('#r-tile').className='landed';$('#r-lbl').textContent='A letra é';
      $('#r-msg').innerHTML=`<span class="rise" style="display:inline-block">Tudo começa com <b>${esc(letter)}</b>. Valendo!</span>`;
      setTimeout(()=>{ov.innerHTML='';done&&done();},750);
    }
  },75);
}
function confetti(){
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return `<div class="confetti" aria-hidden="true">${Array.from({length:26},()=>{
    const l=letters[Math.floor(Math.random()*26)],c=PLAYER_COLORS[Math.floor(Math.random()*8)];
    return `<span style="left:${Math.random()*100}%;color:${c};font-size:${18+Math.random()*26}px;animation-delay:${Math.random()*0.9}s;animation-duration:${2.6+Math.random()*1.8}s">${l}</span>`;}).join('')}</div>`;
}
function renderReveal(){
  const app=$('#app');const isFinal=game.phase==='final';
  const sorted=[...game.players].sort((a,b)=>b.score-a.score);
  const max=Math.max(1,...sorted.map(p=>p.score));
  const stopper=game.players.find(p=>p.id===game.stopperId);
  const winner=sorted[0];
  const isHost=game.mode==='solo'||(room&&room.isHost);
  let head='';
  if(isFinal){
    const pod=[sorted[1],sorted[0],sorted[2]].filter(Boolean);
    const heights=[176,256,136],labels=['2º','1º','3º'];
    head=`<div class="center-col"><span style="color:var(--violet)">${ICON.trophy}</span>
      <div class="podium">${pod.map((p,i)=>{
        const first=p===winner;
        return `<div class="pod${first?' first':''}">${first?`<span class="swing">${ICON.crown}</span>`:''}
          ${tile(p.letter,p.color,first?76:52)}
          <div class="pod-block" style="height:${first?256:i===0?176:136}px">${first?'1º':p===sorted[1]?'2º':'3º'}</div></div>`;}).join('')}
      </div>
      <h2 style="font-size:30px">${winner.id===myId?'Você venceu!':`A letra ${esc(winner.letter)} venceu!`}</h2></div>`;
  }else{
    head=`<div class="center-col">
      <div class="row" style="justify-content:center"><span class="stop-sign" style="width:62px;height:62px;font-size:17px">STOP</span>${tile(game.letter,'#6D28D9',62)}</div>
      <h2 style="font-size:30px">${!stopper?'O tempo acabou!':stopper.id===myId?'Você gritou STOP!':`A letra ${esc(stopper.letter)} gritou STOP!`}</h2>
      <div class="small dim">Rodada ${game.round} de ${game.totalRounds} · letra ${esc(game.letter)}</div></div>`;
  }
  const scoreRows=sorted.map((p,i)=>{
    const gain=game.points?game.points[p.id].reduce((a,b)=>a+b,0):0;
    return `<div class="card score-row rise" style="animation-delay:${i*80}ms">
      <span class="pos">${i+1}º</span>${tile(p.letter,p.color,40)}
      <div class="grow"><b>${p.id===myId?'Você':'Letra '+esc(p.letter)}</b> ${gain?`<span class="gain">+${gain}</span>`:''}
        <div class="sbar"><div style="width:${p.score/max*100}%;background:${p.color}"></div></div></div>
      <span class="total" data-count="${p.score}">0</span></div>`;
  }).join('');
  const answersHtml=CATEGORIES.map((c,i)=>`
    <div><div class="ans-title">${esc(c)} · ${esc(game.letter)}</div>
    <section class="card" style="padding:.25rem 0">${game.players.map(p=>{
      const a=(game.answers[p.id]||[])[i]||'';const pts=game.points?game.points[p.id][i]:0;
      return `<div class="ans-row">${tile(p.letter,p.color,32)}
        <span class="ans${pts===0?' zero':''}">${a?esc(a):'—'}</span>
        <span class="pts-badge p${pts}">${pts}</span></div>`;}).join('')}
    </section></div>`).join('');
  let actions='';
  if(!isFinal){
    actions=isHost?`<button class="btn primary wide" id="next">${ICON.play} Próxima rodada</button>`
      :'<p class="small dim" style="text-align:center">Esperando o anfitrião puxar a próxima rodada…</p>';
  }else if(game.mode==='solo'){
    actions=`<button class="btn primary wide" id="again">${ICON.rotate} Jogar de novo</button>
             <button class="btn wide" id="home">Voltar ao início</button>`;
  }else{
    actions=(isHost?`<button class="btn primary wide" id="again">${ICON.rotate} Jogar de novo na sala</button>`:'')
      +`<button class="btn wide" id="home">Voltar ao início</button>`;
  }
  app.innerHTML=`${confetti()}${topRow(isFinal?'Fim de jogo':`Rodada ${game.round} de ${game.totalRounds}`)}
    ${head}${scoreRows}${answersHtml}${actions}
    <button class="apoie" id="apoie"><span class="heart">♥</span> Apoie o projeto</button>`;
  bindLeave();$('#apoie').onclick=openApoie;
  app.querySelectorAll('[data-count]').forEach(el=>{
    const target=+el.dataset.count,t0=performance.now();
    const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/750));el.textContent=Math.round(target*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step);};
    requestAnimationFrame(step);
  });
  const next=$('#next');if(next)next.onclick=()=>{if(game.mode==='solo')nextRound();else hostStartRound();};
  const again=$('#again');if(again)again.onclick=()=>{
    if(game.mode==='solo'){game.players.forEach(p=>p.score=0);game.round=0;game.usedLetters=[];nextRound();}
    else{const s=room.state;s.players.forEach(p=>p.score=0);s.round=0;s.usedLetters=[];hostStartRound();}
  };
  const home=$('#home');if(home)home.onclick=()=>{
    if(game.mode==='room'){closeRoomConn(true);store.del('stop-room-code');}
    game=null;renderHome();
  };
  window.scrollTo(0,0);
}
renderHome();
