const request   = require('supertest');
const createApp = require('../app');

let app, token;

const orderBody = {
  numeroPedido: 'v10089016vdb',
  valorTotal:   10000,
  dataCriacao:  '2023-07-19T12:24:11.529Z',
  items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }]
};

beforeAll(async () => {
  app = await createApp(':memory:');
  await request(app).post('/auth/register').send({ username: 'admin', password: '123456' });
  const r = await request(app).post('/auth/login').send({ username: 'admin', password: '123456' });
  token = r.body.token;
});

const auth = () => ({ Authorization: 'Bearer ' + token });

describe('POST /auth/register', () => {
  it('201 — usuário criado',    async () => { expect((await request(app).post('/auth/register').send({ username: 'novo', password: 'abc' })).status).toBe(201); });
  it('409 — duplicado',         async () => { expect((await request(app).post('/auth/register').send({ username: 'admin', password: '123' })).status).toBe(409); });
  it('400 — sem username',      async () => { expect((await request(app).post('/auth/register').send({ password: '123' })).status).toBe(400); });
});

describe('POST /auth/login', () => {
  it('200 — retorna token',     async () => { const r = await request(app).post('/auth/login').send({ username: 'admin', password: '123456' }); expect(r.status).toBe(200); expect(r.body).toHaveProperty('token'); });
  it('401 — senha errada',      async () => { expect((await request(app).post('/auth/login').send({ username: 'admin', password: 'x' })).status).toBe(401); });
});

describe('POST /order', () => {
  it('401 — sem token',         async () => { expect((await request(app).post('/order').send(orderBody)).status).toBe(401); });
  it('201 — pedido criado',     async () => {
    const r = await request(app).post('/order').set(auth()).send(orderBody);
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ orderId: 'v10089016vdb', value: 10000, creationDate: '2023-07-19T12:24:11.529Z', items: [{ productId: 2434, quantity: 1, price: 1000 }] });
  });
  it('409 — duplicado',         async () => { expect((await request(app).post('/order').set(auth()).send(orderBody)).status).toBe(409); });
  it('400 — body inválido',     async () => { expect((await request(app).post('/order').set(auth()).send({ valorTotal: 100 })).status).toBe(400); });
});

describe('GET /order/list',     () => {
  it('200 — retorna array',     async () => { const r = await request(app).get('/order/list').set(auth()); expect(r.status).toBe(200); expect(Array.isArray(r.body)).toBe(true); });
});

describe('GET /order/:id',      () => {
  it('200 — encontrado',        async () => { expect((await request(app).get('/order/v10089016vdb').set(auth())).status).toBe(200); });
  it('404 — não encontrado',    async () => { expect((await request(app).get('/order/xxx').set(auth())).status).toBe(404); });
});

describe('PUT /order/:id',      () => {
  it('200 — atualizado',        async () => { const r = await request(app).put('/order/v10089016vdb').set(auth()).send({ ...orderBody, valorTotal: 99999 }); expect(r.status).toBe(200); expect(r.body.value).toBe(99999); });
  it('404 — não encontrado',    async () => { expect((await request(app).put('/order/xxx').set(auth()).send(orderBody)).status).toBe(404); });
});

describe('DELETE /order/:id',   () => {
  it('200 — deletado',          async () => { expect((await request(app).delete('/order/v10089016vdb').set(auth())).status).toBe(200); });
  it('404 — já deletado',       async () => { expect((await request(app).delete('/order/v10089016vdb').set(auth())).status).toBe(404); });
});
