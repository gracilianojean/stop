/* Stop — login obrigatório + assinatura R$ 5/mês (decisão do Jean, 2026-12-30).
   Firebase Auth + Firestore REST, mesmo padrão dos outros apps do Jean.
   Projeto Firebase compartilhado com o Instantes (o Stop não tinha um próprio);
   assinaturas em subscriptions_stop/{uid}. Liberação manual pelo Jean no painel
   (botão Assinatura logado como Jean). Conta do Jean sempre liberada. */
'use strict';
(function(){
const FB={apiKey:"AIzaSyDf5Dy_AnhvYarUJeH5vntkerRyontJfmo",projectId:"instantes-20d7d"};
const OWNER="jeansacramentograciliano@gmail.com";
const COL="subscriptions_stop";
let auth=null, sub=null, onEnter=null, mode='in', msg='', msgErr=false, busy=false;
try{auth=JSON.parse(localStorage.getItem('stop-auth')||'null');}catch(e){auth=null;}
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isOwner=()=>Boolean(auth&&auth.email===OWNER&&auth.emailVerified);
const fmtD=ms=>new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Sao_Paulo'}).format(new Date(ms));
function saveAuth(a){auth=a;if(a)localStorage.setItem('stop-auth',JSON.stringify(a));else{localStorage.removeItem('stop-auth');sub=null;}}
async function authCall(action,body){
  const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+action+'?key='+encodeURIComponent(FB.apiKey),
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error((d.error&&d.error.message)||'AUTH_ERROR');
  return d;
}
async function profile(idToken){
  const d=await authCall('lookup',{idToken});const u=(d.users||[])[0]||{};
  return {email:(u.email||'').toLowerCase(),emailVerified:Boolean(u.emailVerified),localId:u.localId||''};
}
async function refresh(){
  if(!auth||!auth.refreshToken)return false;
  try{
    const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+encodeURIComponent(FB.apiKey),
      {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
       body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(auth.refreshToken)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error('refresh');
    const p=await profile(d.id_token);
    saveAuth({idToken:d.id_token,refreshToken:d.refresh_token,expiresAt:Date.now()+Number(d.expires_in||3600)*1000,...p,paidUntil:auth.paidUntil||0});
    return true;
  }catch(e){if(!navigator.onLine)return Boolean(auth);saveAuth(null);return false;}
}
async function ensure(){if(auth&&auth.expiresAt&&auth.expiresAt-Date.now()>60000)return true;return refresh();}
const fsBase='https://firestore.googleapis.com/v1/projects/'+FB.projectId+'/databases/(default)/documents';
async function fs(path,opts){
  opts=opts||{};await ensure();
  const r=await fetch(fsBase+path,{method:opts.method||'GET',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+(auth?auth.idToken:'')},
    body:opts.body?JSON.stringify(opts.body):undefined});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error((d.error&&d.error.message)||('HTTP '+r.status));e.status=r.status;throw e;}
  return d;
}
function subFromDoc(doc){
  const f=(doc&&doc.fields)||{};
  return {uid:doc?doc.name.split('/').pop():'',
    email:(f.email&&f.email.stringValue)||'',
    status:(f.status&&f.status.stringValue)||'',
    paidUntil:f.paidUntil&&f.paidUntil.timestampValue?Date.parse(f.paidUntil.timestampValue):0,
    requestedAt:f.requestedAt&&f.requestedAt.timestampValue?Date.parse(f.requestedAt.timestampValue):0};
}
async function loadSub(){
  if(isOwner()){sub={status:'dono',paidUntil:Infinity};return sub;}
  try{
    const d=await fs('/'+COL+'/'+auth.localId);
    sub=subFromDoc(d);
    if(auth){auth.paidUntil=sub.paidUntil;saveAuth(auth);}
  }catch(e){
    if(e.status===404)sub={status:'',paidUntil:0};
    else if(auth&&auth.paidUntil&&auth.paidUntil>Date.now())sub={status:'ativo',paidUntil:auth.paidUntil}; /* offline: vale o cache até vencer */
    else sub={status:'erro',paidUntil:0};
  }
  return sub;
}
const active=()=>isOwner()||Boolean(sub&&sub.paidUntil>Date.now()&&sub.status!=='bloqueado');
function qrHtml(){
  const p=window.STOP_PIX;
  return `<div class="qr"><svg viewBox="-4 -4 ${p.qrSize+8} ${p.qrSize+8}" role="img" aria-label="QR Pix de R$ 5,00"><rect x="-4" y="-4" width="${p.qrSize+8}" height="${p.qrSize+8}" fill="#fff"/><path d="${p.qrPath}" fill="#123038"/></svg></div>
  <p class="pix-key">${esc(p.key)}</p>`;
}
async function copyText(t,btn,label){
  try{await navigator.clipboard.writeText(t);btn.textContent='Copiado!';}
  catch(e){btn.textContent=label;}
}
function bindPixButtons(){
  const p=window.STOP_PIX;
  const ck=$('#copy-pix-key'),cc=$('#copy-pix-code');
  if(ck)ck.onclick=e=>copyText(p.key,e.target,'Copia a chave acima');
  if(cc)cc.onclick=e=>copyText(p.payload,e.target,'Copia a chave acima');
}
function gateShell(inner){
  const app=$('#app');app.className='wrap';
  app.innerHTML=`
  <h1 class="poster rise" aria-label="Stop — cada jogador é uma letra">STOP</h1>
  <p class="subtitle rise">Cada jogador é uma letra. Sorteia a letra, preenche os 15 temas correndo e grita STOP antes dos outros.</p>
  ${inner}
  <p class="footer-note">Assinatura R$ 5/mês · v1.1</p>`;
  window.scrollTo(0,0);
}
const inputStyle='width:100%;border:2px solid var(--ink);border-radius:6px;background:#fff;font-family:inherit;font-size:16px;padding:.8rem;margin-top:.35rem;color:var(--ink)';
const labelStyle='display:block;font-weight:800;font-size:14px;margin-top:1rem;text-align:left';
const linkStyle='background:none;border:none;color:var(--ink);font-weight:800;font-size:15px;text-decoration:underline;text-underline-offset:3px;padding:.4rem 0;text-align:left';
function renderLogin(){
  gateShell(`<section class="card rise" style="animation-delay:80ms">
    <h2>${mode==='in'?'Entrar pra jogar':'Criar sua conta'}</h2>
    <div class="small dim" style="margin-top:.35rem">O Stop agora é por assinatura: <b>R$ 5/mês</b> no Pix. Entra com sua conta pra jogar.</div>
    <form id="gate-form">
      <label style="${labelStyle}">E-mail<input id="gate-email" type="email" autocomplete="email" required style="${inputStyle}"></label>
      <label style="${labelStyle}">Senha<input id="gate-pass" type="password" autocomplete="${mode==='in'?'current-password':'new-password'}" required style="${inputStyle}"></label>
      <button class="btn primary wide" type="submit" style="margin-top:1.25rem" ${busy?'disabled':''}>${busy?'Um instante…':mode==='in'?'Entrar':'Criar conta'}</button>
    </form>
    ${msg?`<p class="${msgErr?'error':'small'}" style="margin:.9rem 0 0;font-weight:700">${esc(msg)}</p>`:''}
    <div style="display:flex;flex-direction:column;align-items:flex-start;margin-top:.75rem">
      <button id="gate-toggle" style="${linkStyle}">${mode==='in'?'Primeiro acesso? Criar conta':'Já tenho conta? Entrar'}</button>
      <button id="gate-forgot" style="${linkStyle}">Esqueci a senha</button>
    </div>
  </section>`);
  $('#gate-toggle').onclick=()=>{mode=mode==='in'?'up':'in';msg='';renderLogin();};
  $('#gate-forgot').onclick=async()=>{
    const email=$('#gate-email').value.trim().toLowerCase();
    if(!email){msg='Escreve teu e-mail acima e toca de novo em “Esqueci a senha”.';msgErr=true;renderLogin();return;}
    try{await authCall('sendOobCode',{requestType:'PASSWORD_RESET',email});
      msg='Mandei um e-mail pra você criar uma senha nova.';msgErr=false;
    }catch(e){msg='Não consegui mandar o e-mail agora. Tenta de novo.';msgErr=true;}
    renderLogin();
  };
  $('#gate-form').onsubmit=async e=>{
    e.preventDefault();busy=true;msg='';renderLogin();
    const email=$('#gate-email').value.trim().toLowerCase(),password=$('#gate-pass').value;
    try{
      const d=await authCall(mode==='in'?'signInWithPassword':'signUp',{email,password,returnSecureToken:true});
      const p=await profile(d.idToken);
      if(!p.emailVerified){
        try{await authCall('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:d.idToken});}catch(err){}
        busy=false;mode='in';
        msg='Mandei um e-mail de confirmação pra '+email+'. Toca no link dele e depois entra de novo aqui.';
        msgErr=false;renderLogin();return;
      }
      saveAuth({idToken:d.idToken,refreshToken:d.refreshToken,expiresAt:Date.now()+Number(d.expiresIn||3600)*1000,...p,paidUntil:0});
      busy=false;await checkAndEnter();
    }catch(err){
      busy=false;
      const code=String(err.message||'').split(' ')[0];
      const errs={EMAIL_EXISTS:'Esse e-mail já tem conta. Toca em “Já tenho conta? Entrar”.',
        EMAIL_NOT_FOUND:'Não achei conta com esse e-mail. No primeiro acesso, toca em “Criar conta”.',
        INVALID_PASSWORD:'Senha errada. Confere e tenta de novo.',
        INVALID_LOGIN_CREDENTIALS:'E-mail ou senha errados. Confere e tenta de novo.',
        WEAK_PASSWORD:'Senha curta demais: usa pelo menos 6 caracteres.',
        TOO_MANY_ATTEMPTS_TRY_LATER:'Muitas tentativas seguidas. Espera um pouco e tenta de novo.'};
      msg=errs[code]||'Não consegui entrar agora. Confere a internet e tenta de novo.';msgErr=true;renderLogin();
    }
  };
}
function renderPay(){
  const pending=sub&&sub.status==='pendente';
  const expired=sub&&sub.paidUntil&&sub.paidUntil<=Date.now();
  gateShell(`<section class="card rise" style="animation-delay:80ms;text-align:center">
    <h2>Assinatura do Stop</h2>
    <div class="small dim" style="margin-top:.35rem">${expired?'Sua assinatura venceu em '+fmtD(sub.paidUntil)+'. Renova pra continuar jogando.':'Pra jogar, a assinatura é <b>R$ 5/mês</b>. Paga no Pix e avisa aqui:'}</div>
    <div style="margin-top:1rem">${qrHtml()}</div>
    <div class="row" style="justify-content:center;flex-wrap:wrap">
      <button class="btn violet" id="copy-pix-key" style="padding:.8rem 1rem">Copiar chave</button>
      <button class="btn" id="copy-pix-code" style="padding:.8rem 1rem">Copiar código Pix</button>
    </div>
    ${pending?'<p class="small" style="font-weight:800;margin:1rem 0 0">Pedido enviado. Assim que o Jean confirmar o Pix, sua conta é liberada por 30 dias — toca em “Verificar de novo”.</p>':''}
    ${msg?`<p class="${msgErr?'error':'small'}" style="margin:.9rem 0 0;font-weight:700">${esc(msg)}</p>`:''}
    <button class="btn primary wide" id="paid" style="margin-top:1.25rem" ${busy?'disabled':''}>${pending?'Já paguei — avisar de novo':'Já paguei os R$ 5'}</button>
    <button class="btn wide" id="recheck" style="margin-top:.75rem;padding:.9rem" ${busy?'disabled':''}>Verificar de novo</button>
    <div style="margin-top:.75rem"><button id="gate-logout" style="${linkStyle}">Sair (${esc(auth?auth.email:'')})</button></div>
  </section>`);
  bindPixButtons();
  $('#paid').onclick=async()=>{
    busy=true;msg='';renderPay();
    try{
      const fields={email:{stringValue:auth.email},status:{stringValue:'pendente'},
        requestedAt:{timestampValue:new Date().toISOString()}};
      if(sub&&sub.paidUntil){
        await fs('/'+COL+'/'+auth.localId+'?updateMask.fieldPaths=email&updateMask.fieldPaths=status&updateMask.fieldPaths=requestedAt',
          {method:'PATCH',body:{fields}});
      }else{
        await fs('/'+COL+'?documentId='+encodeURIComponent(auth.localId),{method:'POST',body:{fields}});
      }
      sub={...(sub||{}),status:'pendente'};
      msg='Pronto! O Jean confere o Pix e libera sua conta.';msgErr=false;
    }catch(e){
      if(e.status===409){ /* já existe: atualiza o pedido */
        try{await fs('/'+COL+'/'+auth.localId+'?updateMask.fieldPaths=email&updateMask.fieldPaths=status&updateMask.fieldPaths=requestedAt',
          {method:'PATCH',body:{fields:{email:{stringValue:auth.email},status:{stringValue:'pendente'},requestedAt:{timestampValue:new Date().toISOString()}}}});
          sub={...(sub||{}),status:'pendente'};msg='Pronto! O Jean confere o Pix e libera sua conta.';msgErr=false;
        }catch(e2){msg='Não consegui registrar o pedido agora. Tenta de novo.';msgErr=true;}
      }else{msg='Não consegui registrar o pedido agora. Tenta de novo.';msgErr=true;}
    }
    busy=false;renderPay();
  };
  $('#recheck').onclick=async()=>{busy=true;msg='';renderPay();await loadSub();busy=false;
    if(active()){onEnter&&onEnter();}else{msg='Ainda não liberado. Se já pagou, espera a confirmação do Jean.';msgErr=false;renderPay();}};
  $('#gate-logout').onclick=()=>{saveAuth(null);msg='';renderLogin();};
}
async function checkAndEnter(){
  if(!auth){renderLogin();return;}
  await loadSub();
  if(active()){onEnter&&onEnter();}
  else renderPay();
}
/* ---------- modal Assinatura (dentro do jogo) + painel do Jean ---------- */
async function openAssinatura(){
  const m=$('#modal');
  let body='';
  if(isOwner()){
    body=`<p class="small dim">Você é o dono: sua conta é sempre liberada. Painel de assinantes do Stop:</p>
      <div id="panel-list" class="small" style="text-align:left;margin-top:.75rem">Carregando assinantes…</div>`;
  }else{
    const until=sub&&sub.paidUntil?fmtD(sub.paidUntil):null;
    body=`<p class="small dim">${until&&sub.paidUntil>Date.now()
      ?'Sua assinatura vale até <b>'+until+'</b>. Pra renovar por mais 30 dias, paga R$ 5 no Pix e avisa:'
      :'Assinatura de <b>R$ 5/mês</b> no Pix:'}</p>
      ${qrHtml()}
      <div class="row" style="justify-content:center;flex-wrap:wrap">
        <button class="btn violet" id="copy-pix-key" style="padding:.8rem 1rem">Copiar chave</button>
        <button class="btn" id="copy-pix-code" style="padding:.8rem 1rem">Copiar código Pix</button>
      </div>
      <p class="small" id="sub-msg" style="font-weight:700"></p>
      <button class="btn primary wide" id="renew" style="margin-top:.5rem">Já paguei os R$ 5</button>`;
  }
  m.innerHTML=`<div class="modal-back" id="sub-back"><div class="modal-card" style="max-height:88vh;overflow:auto">
    <h2>Assinatura</h2>${body}
    <div class="row" style="justify-content:center;margin-top:1rem;flex-wrap:wrap">
      <button class="btn" id="sub-logout" style="padding:.8rem 1rem">Sair</button>
      <button class="btn violet" id="close-sub" style="padding:.8rem 1rem">Fechar</button>
    </div>
    <p class="small dim" style="margin:.75rem 0 0">${esc(auth?auth.email:'')} · v1.1</p>
  </div></div>`;
  $('#close-sub').onclick=()=>m.innerHTML='';
  $('#sub-back').onclick=e=>{if(e.target.id==='sub-back')m.innerHTML='';};
  $('#sub-logout').onclick=()=>{m.innerHTML='';saveAuth(null);msg='';renderLogin();};
  bindPixButtons();
  const renew=$('#renew');
  if(renew)renew.onclick=async()=>{
    renew.disabled=true;
    try{
      const fields={email:{stringValue:auth.email},status:{stringValue:'pendente'},requestedAt:{timestampValue:new Date().toISOString()}};
      try{await fs('/'+COL+'/'+auth.localId+'?updateMask.fieldPaths=email&updateMask.fieldPaths=status&updateMask.fieldPaths=requestedAt',{method:'PATCH',body:{fields}});}
      catch(e){await fs('/'+COL+'?documentId='+encodeURIComponent(auth.localId),{method:'POST',body:{fields}});}
      $('#sub-msg').textContent='Pedido enviado. O Jean confere o Pix e libera +30 dias.';
    }catch(e){$('#sub-msg').textContent='Não consegui registrar agora. Tenta de novo.';}
    renew.disabled=false;
  };
  if(isOwner())renderPanel();
}
async function renderPanel(){
  const el=$('#panel-list');if(!el)return;
  try{
    const d=await fs('/'+COL+'?pageSize=300');
    const rows=(d.documents||[]).map(subFromDoc)
      .sort((a,b)=>(a.status==='pendente'?0:1)-(b.status==='pendente'?0:1)||b.requestedAt-a.requestedAt);
    if(!rows.length){el.innerHTML='Nenhum assinante ainda.';return;}
    el.innerHTML=rows.map(r=>{
      const st=r.status==='pendente'?'<b style="color:var(--accent)">aguardando liberação</b>'
        :r.status==='bloqueado'?'bloqueado'
        :r.paidUntil>Date.now()?'ativo até '+fmtD(r.paidUntil):'vencido';
      return `<div style="border-top:2px dashed var(--border);padding:.6rem 0">
        <div style="font-weight:800;word-break:break-all">${esc(r.email||r.uid)}</div>
        <div class="dim">${st}</div>
        <div class="row" style="margin-top:.4rem;flex-wrap:wrap">
          <button class="btn violet" data-grant="${esc(r.uid)}" style="padding:.45rem .8rem;font-size:14px">Liberar +30 dias</button>
          <button class="btn" data-block="${esc(r.uid)}" style="padding:.45rem .8rem;font-size:14px">Bloquear</button>
        </div></div>`;
    }).join('');
    el.querySelectorAll('[data-grant]').forEach(b=>b.onclick=async()=>{
      b.disabled=true;
      const row=rows.find(r=>r.uid===b.dataset.grant);
      const base=Math.max(Date.now(),row?row.paidUntil:0);
      try{await fs('/'+COL+'/'+b.dataset.grant+'?updateMask.fieldPaths=status&updateMask.fieldPaths=paidUntil',
        {method:'PATCH',body:{fields:{status:{stringValue:'ativo'},paidUntil:{timestampValue:new Date(base+30*86400000).toISOString()}}}});
        renderPanel();
      }catch(e){b.disabled=false;b.textContent='Erro — tenta de novo';}
    });
    el.querySelectorAll('[data-block]').forEach(b=>b.onclick=async()=>{
      b.disabled=true;
      try{await fs('/'+COL+'/'+b.dataset.block+'?updateMask.fieldPaths=status&updateMask.fieldPaths=paidUntil',
        {method:'PATCH',body:{fields:{status:{stringValue:'bloqueado'},paidUntil:{timestampValue:new Date(0).toISOString()}}}});
        renderPanel();
      }catch(e){b.disabled=false;b.textContent='Erro — tenta de novo';}
    });
  }catch(e){
    el.innerHTML='Não consegui carregar os assinantes. Se as regras novas do Firestore ainda não foram publicadas no console, publica e tenta de novo.';
  }
}
window.StopAuth={
  isOwner, email:()=>auth?auth.email:'',
  openAssinatura,
  async start(enter){
    onEnter=enter;
    if(auth){await refresh();}
    if(!auth){renderLogin();return;}
    await checkAndEnter();
  }
};
})();
