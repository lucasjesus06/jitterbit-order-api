/**
 * Testes de integração — sobem a aplicação real com banco em memória
 * e testam o fluxo HTTP completo via Supertest.
 */
const request   = require('supertest');
const path      = require('path');
const fs        = require('fs');
const createApp = require('../../infrastructure/http/app');

const TEST_DB = path.join(__dirname, 'test.db');
let app, token;

const orderBody = {
  numeroPedido: 'v10089015vdb-01',
  valorTotal:   10000,
  dataCriacao:  '2023-07-19T12:24:11.529Z',
  items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }]
};

// Sobe a app uma vez para todos os testes
beforeAll(async () => {
  app = await createApp(TEST_DB);
  await request(app).post('/auth/register').send({ username: 'u', password: 'p' });
  const r = await request(app).post('/auth/login').send({ username: 'u', password: 'p' });
  token = r.body.token;
});

// Remove o banco de teste após todos os testes
afterAll(() => { if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB); });

const auth = () => ({ Authorization: `Bearer ${token}` });

// ─── AUTH ──────────────────────────────────────────────────────────────────
describe('POST /auth/register', () => {
  it('409 para username duplicado', async () => {
    const r = await request(app).post('/auth/register').send({ username: 'u', password: 'p' });
    expect(r.status).toBe(409);
  });
  it('400 se campos ausentes', async () => {
    const r = await request(app).post('/auth/register').send({ username: 'x' });
    expect(r.status).toBe(400);
  });
});

describe('POST /auth/login', () => {
  it('200 e retorna token', async () => {
    const r = await request(app).post('/auth/login').send({ username: 'u', password: 'p' });
    expect(r.status).toBe(200);
    expect(r.body).toHaveProperty('token');
  });
  it('401 para senha errada', async () => {
    const r = await request(app).post('/auth/login').send({ username: 'u', password: 'x' });
    expect(r.status).toBe(401);
  });
});

// ─── PROTEÇÃO JWT ──────────────────────────────────────────────────────────
describe('Rotas sem token', () => {
  it('GET /order/list retorna 401', async () => {
    expect((await request(app).get('/order/list')).status).toBe(401);
  });
  it('POST /order retorna 401', async () => {
    expect((await request(app).post('/order').send(orderBody)).status).toBe(401);
  });
});

// ─── POST /order ───────────────────────────────────────────────────────────
describe('POST /order', () => {
  it('201 — cria pedido e retorna JSON mapeado', async () => {
    const r = await request(app).post('/order').set(auth()).send(orderBody);
    expect(r.status).toBe(201);
    expect(r.body.orderId).toBe('v10089015vdb-01');
    expect(r.body.value).toBe(10000);
    expect(r.body.items[0].productId).toBe(2434);
  });
  it('409 — pedido duplicado', async () => {
    expect((await request(app).post('/order').set(auth()).send(orderBody)).status).toBe(409);
  });
  it('400 — body inválido', async () => {
    expect((await request(app).post('/order').set(auth()).send({ valorTotal: 100 })).status).toBe(400);
  });
});

// ─── GET /order/:id ────────────────────────────────────────────────────────
describe('GET /order/:numeroPedido', () => {
  it('200 — retorna pedido com items', async () => {
    const r = await request(app).get('/order/v10089015vdb-01').set(auth());
    expect(r.status).toBe(200);
    expect(r.body.items).toHaveLength(1);
  });
  it('404 — pedido inexistente', async () => {
    expect((await request(app).get('/order/XXX').set(auth())).status).toBe(404);
  });
});

// ─── GET /order/list ───────────────────────────────────────────────────────
describe('GET /order/list', () => {
  it('200 — retorna data + pagination', async () => {
    const r = await request(app).get('/order/list').set(auth());
    expect(r.status).toBe(200);
    expect(r.body).toHaveProperty('data');
    expect(r.body).toHaveProperty('pagination');
    expect(r.body.pagination).toHaveProperty('total');
    expect(r.body.pagination).toHaveProperty('totalPages');
  });
  it('200 — paginação com ?page=1&limit=1', async () => {
    const r = await request(app).get('/order/list?page=1&limit=1').set(auth());
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
  });
});

// ─── PUT /order/:id ────────────────────────────────────────────────────────
describe('PUT /order/:numeroPedido', () => {
  it('200 — atualiza e retorna novo valor', async () => {
    const r = await request(app).put('/order/v10089015vdb-01').set(auth())
      .send({ ...orderBody, valorTotal: 99999 });
    expect(r.status).toBe(200);
    expect(r.body.value).toBe(99999);
  });
  it('404 — pedido inexistente', async () => {
    expect((await request(app).put('/order/XXX').set(auth()).send(orderBody)).status).toBe(404);
  });
});

// ─── DELETE /order/:id ─────────────────────────────────────────────────────
describe('DELETE /order/:numeroPedido', () => {
  it('200 — deleta e retorna mensagem', async () => {
    const r = await request(app).delete('/order/v10089015vdb-01').set(auth());
    expect(r.status).toBe(200);
    expect(r.body.mensagem).toMatch(/deletado/i);
  });
  it('404 — pedido já deletado', async () => {
    expect((await request(app).delete('/order/v10089015vdb-01').set(auth())).status).toBe(404);
  });
});
