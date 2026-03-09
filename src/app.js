/**
 * =============================================================================
 * APLICAÇÃO EXPRESS
 * Registra todos os middlewares e rotas.
 * =============================================================================
 */
const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');

const createDatabase               = require('./database');
const { OrderRepository,
        UserRepository }           = require('./repositories');
const { AppError,
        OrderRequestDTO,
        AuthRequestDTO }           = require('./domain');

const JWT_SECRET     = process.env.JWT_SECRET  || 'jitterbit-secret-dev';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES || '8h';

// ---------------------------------------------------------------------------
// Middleware de autenticação JWT
// ---------------------------------------------------------------------------
function requireAuth(req, res, next) {
  const header = req.headers['authorization'] || '';
  if (!header.startsWith('Bearer '))
    return res.status(401).json({ erro: 'Token não fornecido.' });

  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

// ---------------------------------------------------------------------------
// Factory principal
// ---------------------------------------------------------------------------
async function createApp(dbPath) {
  const db        = await createDatabase(dbPath);
  const orderRepo = new OrderRepository(db);
  const userRepo  = new UserRepository(db);

  const app = express();

  // ── Middlewares globais ────────────────────────────────────────────────
  app.use(express.json());                        // parse application/json
  app.use(express.urlencoded({ extended: true })); // parse form bodies

  // Log de toda requisição — útil para debug
  app.use((req, _res, next) => {
    console.log(`→ ${req.method} ${req.path}`, JSON.stringify(req.body));
    next();
  });

  // ── AUTH ──────────────────────────────────────────────────────────────

  /**
   * POST /auth/register
   * Body: { username, password }
   */
  app.post('/auth/register', async (req, res, next) => {
    try {
      const dto  = new AuthRequestDTO(req.body); // valida e extrai campos
      const exists = userRepo.findByUsername(dto.username);
      if (exists) throw new AppError('Usuário já existe.', 409);

      const hash = await bcrypt.hash(dto.password, 10);
      userRepo.save(dto.username, hash);
      res.status(201).json({ mensagem: 'Usuário criado com sucesso.' });
    } catch (err) { next(err); }
  });

  /**
   * POST /auth/login
   * Body: { username, password }
   * Retorna: { token }
   */
  app.post('/auth/login', async (req, res, next) => {
    try {
      const dto  = new AuthRequestDTO(req.body);
      const user = userRepo.findByUsername(dto.username);
      if (!user) throw new AppError('Credenciais inválidas.', 401);

      const valid = await bcrypt.compare(dto.password, user.passwordHash);
      if (!valid) throw new AppError('Credenciais inválidas.', 401);

      const token = jwt.sign(
        { sub: user.id, username: user.username },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      res.json({ token });
    } catch (err) { next(err); }
  });

  // ── ORDERS (protegidas por JWT) ────────────────────────────────────────

  /**
   * POST /order
   * Cria novo pedido.
   * Body: { numeroPedido, valorTotal, dataCriacao, items[] }
   */
  app.post('/order', requireAuth, (req, res, next) => {
    try {
      const dto = new OrderRequestDTO(req.body);
      if (orderRepo.exists(dto.orderId))
        throw new AppError('Pedido já existe.', 409);

      orderRepo.save(dto);
      res.status(201).json({
        orderId:      dto.orderId,
        value:        dto.value,
        creationDate: dto.creationDate,
        items:        dto.items
      });
    } catch (err) { next(err); }
  });

  /**
   * GET /order/list
   * Lista todos os pedidos.
   */
  app.get('/order/list', requireAuth, (_req, res, next) => {
    try {
      res.json(orderRepo.findAll());
    } catch (err) { next(err); }
  });

  /**
   * GET /order/:numeroPedido
   * Busca pedido por ID.
   */
  app.get('/order/:numeroPedido', requireAuth, (req, res, next) => {
    try {
      const order = orderRepo.findById(req.params.numeroPedido);
      if (!order) throw new AppError('Pedido não encontrado.', 404);
      res.json(order);
    } catch (err) { next(err); }
  });

  /**
   * PUT /order/:numeroPedido
   * Atualiza pedido existente.
   */
  app.put('/order/:numeroPedido', requireAuth, (req, res, next) => {
    try {
      if (!orderRepo.exists(req.params.numeroPedido))
        throw new AppError('Pedido não encontrado.', 404);

      const dto = new OrderRequestDTO({
        ...req.body,
        numeroPedido: req.params.numeroPedido  // ID sempre vem da URL
      });
      orderRepo.update(dto);
      res.json({
        orderId:      dto.orderId,
        value:        dto.value,
        creationDate: dto.creationDate,
        items:        dto.items
      });
    } catch (err) { next(err); }
  });

  /**
   * DELETE /order/:numeroPedido
   * Remove pedido.
   */
  app.delete('/order/:numeroPedido', requireAuth, (req, res, next) => {
    try {
      if (!orderRepo.exists(req.params.numeroPedido))
        throw new AppError('Pedido não encontrado.', 404);

      orderRepo.delete(req.params.numeroPedido);
      res.json({ mensagem: 'Pedido deletado com sucesso.' });
    } catch (err) { next(err); }
  });

  // ── ADMIN ─────────────────────────────────────────────────────────────

  /** GET /admin/users — lista usuários (requer JWT) */
  app.get('/admin/users', requireAuth, (_req, res, next) => {
    try { res.json(userRepo.findAll()); }
    catch (err) { next(err); }
  });

  // ── SWAGGER UI ────────────────────────────────────────────────────────
  app.get('/docs/swagger.json', (_req, res) => res.json(swaggerSpec()));
  app.get('/docs', (_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.send(`<!DOCTYPE html><html><head><title>Orders API Docs</title>
<meta charset="utf-8"/><link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head><body><div id="swagger-ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({url:'/docs/swagger.json',dom_id:'#swagger-ui',deepLinking:true});</script>
</body></html>`);
  });

  // ── DASHBOARD ─────────────────────────────────────────────────────────
  app.get('/', (_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.send(dashboardHtml());
  });

  // ── ERROR HANDLER (deve ser o último) ─────────────────────────────────
  app.use((err, _req, res, _next) => {
    if (err instanceof AppError)
      return res.status(err.statusCode).json({ erro: err.message });
    console.error('[Erro inesperado]', err);
    res.status(500).json({ erro: 'Erro interno do servidor.' });
  });

  return app;
}

// ---------------------------------------------------------------------------
// Swagger spec
// ---------------------------------------------------------------------------
function swaggerSpec() {
  return {
    openapi: '3.0.0',
    info: { title: 'Orders API', version: '1.0.0', description: 'Desafio Jitterbit — Professional Services' },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        OrderInput: {
          type: 'object', required: ['numeroPedido','valorTotal','dataCriacao','items'],
          properties: {
            numeroPedido: { type: 'string',  example: 'v10089016vdb' },
            valorTotal:   { type: 'number',  example: 10000 },
            dataCriacao:  { type: 'string',  format: 'date-time', example: '2023-07-19T12:24:11.529Z' },
            items: { type: 'array', items: { type: 'object', required: ['idItem','quantidadeItem','valorItem'],
              properties: { idItem: { type: 'string', example: '2434' }, quantidadeItem: { type: 'integer', example: 1 }, valorItem: { type: 'number', example: 1000 } }
            }}
          }
        },
        OrderOutput: {
          type: 'object',
          properties: {
            orderId:      { type: 'string',  example: 'v10089016vdb' },
            value:        { type: 'number',  example: 10000 },
            creationDate: { type: 'string',  example: '2023-07-19T12:24:11.529Z' },
            items: { type: 'array', items: { type: 'object',
              properties: { productId: { type: 'integer', example: 2434 }, quantity: { type: 'integer', example: 1 }, price: { type: 'number', example: 1000 } }
            }}
          }
        },
        AuthInput: { type: 'object', required: ['username','password'],
          properties: { username: { type: 'string', example: 'admin' }, password: { type: 'string', example: '123456' } }
        },
        Error: { type: 'object', properties: { erro: { type: 'string' } } }
      }
    },
    paths: {
      '/auth/register': { post: { tags:['Auth'], summary:'Registrar usuário',
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref':'#/components/schemas/AuthInput' } } } },
        responses: { 201: { description:'Criado' }, 409: { description:'Já existe' } }
      }},
      '/auth/login': { post: { tags:['Auth'], summary:'Login → JWT',
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref':'#/components/schemas/AuthInput' } } } },
        responses: { 200: { description:'Token JWT' }, 401: { description:'Credenciais inválidas' } }
      }},
      '/order': { post: { tags:['Orders'], summary:'Criar pedido', security:[{bearerAuth:[]}],
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref':'#/components/schemas/OrderInput' } } } },
        responses: { 201: { description:'Criado', content:{ 'application/json':{ schema:{ '$ref':'#/components/schemas/OrderOutput' } } } }, 400:{description:'Inválido'}, 401:{description:'Não autorizado'}, 409:{description:'Já existe'} }
      }},
      '/order/list': { get: { tags:['Orders'], summary:'Listar pedidos', security:[{bearerAuth:[]}],
        responses: { 200:{ description:'Lista', content:{ 'application/json':{ schema:{ type:'array', items:{ '$ref':'#/components/schemas/OrderOutput' } } } } }, 401:{description:'Não autorizado'} }
      }},
      '/order/{numeroPedido}': {
        get:    { tags:['Orders'], summary:'Buscar por ID',    security:[{bearerAuth:[]}], parameters:[{in:'path',name:'numeroPedido',required:true,schema:{type:'string'}}], responses:{200:{description:'Pedido'},401:{description:'Não autorizado'},404:{description:'Não encontrado'}} },
        put:    { tags:['Orders'], summary:'Atualizar pedido', security:[{bearerAuth:[]}], parameters:[{in:'path',name:'numeroPedido',required:true,schema:{type:'string'}}], requestBody:{required:true,content:{'application/json':{schema:{'$ref':'#/components/schemas/OrderInput'}}}}, responses:{200:{description:'Atualizado'},401:{description:'Não autorizado'},404:{description:'Não encontrado'}} },
        delete: { tags:['Orders'], summary:'Deletar pedido',   security:[{bearerAuth:[]}], parameters:[{in:'path',name:'numeroPedido',required:true,schema:{type:'string'}}], responses:{200:{description:'Deletado'},401:{description:'Não autorizado'},404:{description:'Não encontrado'}} }
      }
    }
  };
}

// ---------------------------------------------------------------------------
// Dashboard HTML
// ---------------------------------------------------------------------------
function dashboardHtml() {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Orders API — Dashboard</title>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Segoe UI',sans-serif;background:#0f0f1a;color:#e2e8f0;min-height:100vh}
    header{background:linear-gradient(135deg,#4B0082,#7c3aed);padding:20px 40px;display:flex;align-items:center;gap:14px}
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
    <div class="bar"><input placeholder="🔍 Filtrar orderId..." oninput="ft('tb-o',this.value)"/><button class="btn-i" onclick="loadOrders()">🔄</button></div>
    <div id="tb-o"><div class="empty">Faça login e clique em Atualizar tabelas.</div></div>
  </div>
  <div id="t-items" class="panel">
    <div class="bar"><input placeholder="🔍 Filtrar orderId..." oninput="ft('tb-i',this.value)"/><button class="btn-i" onclick="loadItems()">🔄</button></div>
    <div id="tb-i"><div class="empty">Faça login e clique em Atualizar tabelas.</div></div>
  </div>
  <div id="t-users" class="panel">
    <div class="bar"><button class="btn-i" onclick="loadUsers()">🔄</button></div>
    <div id="tb-u"><div class="empty">Faça login e clique em Atualizar tabelas.</div></div>
  </div>
</div>
<script>
let TK='';
function ms(msg,ok){const e=document.getElementById('ms');e.textContent=msg;e.className='msg '+(ok?'ok':'er')}
async function api(path,opts={}){
  const r=await fetch(path,{headers:{'Content-Type':'application/json','Authorization':'Bearer '+TK},...opts});
  return r.json();
}
async function reg(){
  const u=document.getElementById('u').value.trim();
  const p=document.getElementById('p').value;
  if(!u||!p){ms('Preencha username e password.',false);return;}
  const d=await api('/auth/register',{method:'POST',body:JSON.stringify({username:u,password:p})});
  ms(d.mensagem||d.erro,!!d.mensagem);
}
async function log(){
  const u=document.getElementById('u').value.trim();
  const p=document.getElementById('p').value;
  if(!u||!p){ms('Preencha username e password.',false);return;}
  const d=await api('/auth/login',{method:'POST',body:JSON.stringify({username:u,password:p})});
  if(d.token){TK=d.token;ms('✅ Login realizado!',true);loadAll();}
  else ms(d.erro||'Erro.',false);
}
function loadAll(){loadOrders();loadItems();loadUsers();}
function tbl(id,headers,rows){
  if(!rows.length){document.getElementById(id).innerHTML='<div class="empty">Nenhum registro.</div>';return;}
  const hs=headers.map(h=>'<th>'+h+'</th>').join('');
  const rs=rows.map(r=>'<tr data-s="'+(r[0]||'')+'">'+ r.map(c=>'<td>'+c+'</td>').join('') +'</tr>').join('');
  document.getElementById(id).innerHTML='<table><thead><tr>'+hs+'</tr></thead><tbody>'+rs+'</tbody></table>';
}
async function loadOrders(){
  document.getElementById('tb-o').innerHTML='<div class="empty">Carregando...</div>';
  const d=await api('/order/list');
  if(!Array.isArray(d)){document.getElementById('tb-o').innerHTML='<div class="empty">⚠️ '+(d.erro||'Faça login primeiro.')+'</div>';return;}
  tbl('tb-o',['orderId','value','creationDate','itens'],
    d.map(o=>['<span class="badge">'+o.orderId+'</span>','R$ '+Number(o.value).toFixed(2),o.creationDate,(o.items||[]).length+' item(s)']));
}
async function loadItems(){
  document.getElementById('tb-i').innerHTML='<div class="empty">Carregando...</div>';
  const d=await api('/order/list');
  if(!Array.isArray(d)){document.getElementById('tb-i').innerHTML='<div class="empty">⚠️ Faça login primeiro.</div>';return;}
  const items=d.flatMap(o=>(o.items||[]).map(i=>({orderId:o.orderId,...i})));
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
</html>`;
}

module.exports = createApp;
