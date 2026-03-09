/**
 * Rotas do Dashboard visual e endpoint de admin.
 * GET /       → Dashboard HTML com tabelas do banco
 * GET /users  → Lista usuários (requer JWT)
 */
const express        = require('express');
const authMiddleware = require('../middlewares/authMiddleware');

function dashboardRoute(db) {
  const router = express.Router();

  // Lista usuários — protegido por JWT, usado pelo dashboard
  router.get('/users', authMiddleware, (req, res) => {
    const stmt = db.prepare('SELECT id, username, passwordHash FROM users');
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    res.json(rows);
  });

  // Dashboard HTML — interface visual para visualizar as tabelas
  router.get('/', (req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Orders API — Dashboard</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',sans-serif;background:#0f0f1a;color:#e2e8f0;min-height:100vh}
    header{background:linear-gradient(135deg,#4B0082,#7c3aed);padding:20px 40px;display:flex;align-items:center;gap:14px;box-shadow:0 4px 20px rgba(124,58,237,.4)}
    header h1{font-size:1.5rem;font-weight:700;color:#fff}
    header span{background:rgba(255,255,255,.15);color:#ddd6fe;padding:4px 12px;border-radius:20px;font-size:.8rem}
    .container{max-width:1100px;margin:0 auto;padding:28px 20px}
    .card{background:#1e1b2e;border:1px solid #3b3259;border-radius:12px;padding:24px;margin-bottom:24px}
    .card h2{color:#a78bfa;margin-bottom:16px;font-size:1rem}
    .row{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}
    input{background:#2d2647;border:1px solid #4c3f80;color:#e2e8f0;padding:9px 13px;border-radius:8px;font-size:.875rem;width:200px;outline:none}
    input:focus{border-color:#7c3aed}
    input::placeholder{color:#6b5fa0}
    button{padding:9px 20px;border:none;border-radius:8px;font-size:.875rem;font-weight:600;cursor:pointer;transition:opacity .2s}
    button:hover{opacity:.82}
    .btn-p{background:#7c3aed;color:#fff}.btn-g{background:#059669;color:#fff}.btn-i{background:#0891b2;color:#fff}
    .msg{margin-top:10px;font-size:.82rem;padding:8px 12px;border-radius:6px;display:none}
    .msg.ok{background:#064e3b;color:#6ee7b7;display:block}
    .msg.er{background:#450a0a;color:#fca5a5;display:block}
    .tabs{display:flex;gap:4px}
    .tab{padding:9px 22px;background:#1e1b2e;border:1px solid #3b3259;border-bottom:none;border-radius:8px 8px 0 0;cursor:pointer;font-weight:600;color:#9ca3af;font-size:.875rem}
    .tab.active{background:#2d2647;color:#a78bfa;border-color:#6d28d9}
    .panel{background:#1e1b2e;border:1px solid #3b3259;border-radius:0 12px 12px 12px;padding:22px;display:none}
    .panel.active{display:block}
    .bar{display:flex;gap:10px;margin-bottom:14px;align-items:center}
    .bar input{width:260px}
    table{width:100%;border-collapse:collapse;font-size:.84rem}
    thead tr{background:#2d2647}
    th{padding:11px 13px;text-align:left;color:#a78bfa;font-weight:600;border-bottom:2px solid #4c3f80}
    td{padding:10px 13px;border-bottom:1px solid #2d2647;vertical-align:top}
    tr:hover td{background:#251e3e}
    .badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:.75rem;font-weight:600;background:#1d1135;color:#a78bfa;border:1px solid #4c3f80}
    .empty{text-align:center;padding:40px;color:#6b5fa0}
    .mono{font-family:monospace;font-size:.78rem;color:#7dd3fc;word-break:break-all}
  </style>
</head>
<body>
<header><h1>⚡ Orders API</h1><span>Dashboard</span></header>
<div class="container">
  <div class="card">
    <h2>🔐 Autenticação</h2>
    <div class="row">
      <input id="u" placeholder="Username"/>
      <input id="p" type="password" placeholder="Password"/>
      <button class="btn-g" onclick="reg()">Registrar</button>
      <button class="btn-p" onclick="log()">Login</button>
      <button class="btn-i" onclick="loadAll()">🔄 Atualizar tabelas</button>
    </div>
    <div id="ms" class="msg"></div>
  </div>

  <div class="tabs">
    <div class="tab active" onclick="sw('orders',this)">📦 Orders</div>
    <div class="tab" onclick="sw('items',this)">🧾 Items</div>
    <div class="tab" onclick="sw('users',this)">👤 Users</div>
  </div>

  <div id="t-orders" class="panel active">
    <div class="bar">
      <input placeholder="🔍 Filtrar orderId..." oninput="ft('tb-o',this.value)"/>
      <button class="btn-i" onclick="loadOrders()">🔄</button>
    </div>
    <div id="tb-o"><div class="empty">Faça login e clique em Atualizar tabelas.</div></div>
  </div>

  <div id="t-items" class="panel">
    <div class="bar">
      <input placeholder="🔍 Filtrar orderId..." oninput="ft('tb-i',this.value)"/>
      <button class="btn-i" onclick="loadItems()">🔄</button>
    </div>
    <div id="tb-i"><div class="empty">Faça login e clique em Atualizar tabelas.</div></div>
  </div>

  <div id="t-users" class="panel">
    <div class="bar"><button class="btn-i" onclick="loadUsers()">🔄</button></div>
    <div id="tb-u"><div class="empty">Faça login e clique em Atualizar tabelas.</div></div>
  </div>
</div>

<script>
let TK = localStorage.getItem('_tk') || '';

function ms(msg,ok){const e=document.getElementById('ms');e.textContent=msg;e.className='msg '+(ok?'ok':'er')}

async function api(path,opts={}){
  return fetch(path,{headers:{'Content-Type':'application/json','Authorization':'Bearer '+TK},...opts}).then(r=>r.json());
}

async function reg(){
  const d=await api('/auth/register',{method:'POST',body:JSON.stringify({username:document.getElementById('u').value,password:document.getElementById('p').value})});
  ms(d.mensagem||d.erro,!d.erro);
}

async function log(){
  const d=await api('/auth/login',{method:'POST',body:JSON.stringify({username:document.getElementById('u').value,password:document.getElementById('p').value})});
  if(d.token){TK=d.token;localStorage.setItem('_tk',TK);ms('✅ Login realizado! Token salvo.',true);loadAll();}
  else ms(d.erro||'Erro.',false);
}

function loadAll(){loadOrders();loadItems();loadUsers();}

function tbl(id,headers,rows){
  if(!rows.length){document.getElementById(id).innerHTML='<div class="empty">Nenhum registro encontrado.</div>';return;}
  const hs=headers.map(h=>'<th>'+h+'</th>').join('');
  const rs=rows.map(r=>'<tr data-s="'+(r[0]||'')+'">'+ r.map(c=>'<td>'+c+'</td>').join('') +'</tr>').join('');
  document.getElementById(id).innerHTML='<table><thead><tr>'+hs+'</tr></thead><tbody>'+rs+'</tbody></table>';
}

async function loadOrders(){
  document.getElementById('tb-o').innerHTML='<div class="empty">Carregando...</div>';
  const d=await api('/order/list');
  if(!Array.isArray(d)){document.getElementById('tb-o').innerHTML='<div class="empty">⚠️ '+(d.erro||'Faça login primeiro.')+'</div>';return;}
  tbl('tb-o',['orderId','value','creationDate','itens'],
    d.map(o=>['<span class="badge">'+o.orderId+'</span>','R$ '+Number(o.value).toFixed(2),o.creationDate,o.items.length+' item(s)']));
}

async function loadItems(){
  document.getElementById('tb-i').innerHTML='<div class="empty">Carregando...</div>';
  const d=await api('/order/list');
  if(!Array.isArray(d)){document.getElementById('tb-i').innerHTML='<div class="empty">⚠️ Faça login primeiro.</div>';return;}
  const items=d.flatMap(o=>o.items.map(i=>({orderId:o.orderId,...i})));
  tbl('tb-i',['orderId','productId','quantity','price'],
    items.map(i=>['<span class="badge">'+i.orderId+'</span>',i.productId,i.quantity,'R$ '+Number(i.price).toFixed(2)]));
}

async function loadUsers(){
  document.getElementById('tb-u').innerHTML='<div class="empty">Carregando...</div>';
  const d=await api('/admin/users');
  if(!Array.isArray(d)){document.getElementById('tb-u').innerHTML='<div class="empty">⚠️ '+(d.erro||'Faça login primeiro.')+'</div>';return;}
  tbl('tb-u',['id','username','passwordHash'],
    d.map(u=>[u.id,u.username,'<span class="mono">'+String(u.passwordHash).substring(0,35)+'...</span>']));
}

function ft(id,q){
  document.querySelectorAll('#'+id+' tbody tr').forEach(r=>{
    r.style.display=(!q||r.dataset.s.includes(q))?'':'none';
  });
}

function sw(name,el){
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('t-'+name).classList.add('active');
}
</script>
</body>
</html>`);
  });

  return router;
}

module.exports = dashboardRoute;
