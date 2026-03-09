const express = require('express');
const request = require('supertest');
const Database = require('better-sqlite3');
const SQLiteOrderRepository = require('../../../infrastructure/repositories/SQLiteOrderRepository');
const OrderController = require('../../../infrastructure/http/controllers/OrderController');
const createOrderRouter = require('../../../infrastructure/http/routes/order.routes');
const errorHandler = require('../../../infrastructure/http/middlewares/errorHandler');
const CreateOrderUseCase = require('../../../application/order/use-cases/CreateOrderUseCase');
const GetOrderUseCase = require('../../../application/order/use-cases/GetOrderUseCase');
const ListOrdersUseCase = require('../../../application/order/use-cases/ListOrdersUseCase');
const UpdateOrderUseCase = require('../../../application/order/use-cases/UpdateOrderUseCase');
const DeleteOrderUseCase = require('../../../application/order/use-cases/DeleteOrderUseCase');

function buildTestApp() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE orders (
      orderId TEXT PRIMARY KEY,
      value REAL NOT NULL,
      creationDate TEXT NOT NULL
    );
    CREATE TABLE items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      orderId TEXT NOT NULL,
      productId INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (orderId) REFERENCES orders(orderId)
    );
  `);
  const repo = new SQLiteOrderRepository(db);
  const controller = new OrderController({
    createOrder: new CreateOrderUseCase(repo),
    getOrder:    new GetOrderUseCase(repo),
    listOrders:  new ListOrdersUseCase(repo),
    updateOrder: new UpdateOrderUseCase(repo),
    deleteOrder: new DeleteOrderUseCase(repo)
  });
  const app = express();
  app.use(express.json());
  app.use('/order', createOrderRouter(controller));
  app.use(errorHandler);
  return app;
}

const validBody = {
  numeroPedido: 'v10089016vdb',
  valorTotal: 10000,
  dataCriacao: '2023-07-19T12:24:11.529Z',
  items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }]
};

describe('Integração — Order API', () => {
  let app;
  beforeEach(() => { app = buildTestApp(); });

  describe('POST /order', () => {
    it('retorna 201 e pedido criado', async () => {
      const res = await request(app).post('/order').send(validBody);
      expect(res.status).toBe(201);
      expect(res.body.orderId).toBe('v10089016vdb');
      expect(res.body.value).toBe(10000);
      expect(res.body.items[0].productId).toBe(2434);
    });

    it('retorna 409 ao duplicar pedido', async () => {
      await request(app).post('/order').send(validBody);
      const res = await request(app).post('/order').send(validBody);
      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('erro');
    });

    it('retorna 400 quando items está vazio', async () => {
      const res = await request(app).post('/order').send({ ...validBody, items: [] });
      expect(res.status).toBe(400);
    });

    it('retorna 400 quando numeroPedido está ausente', async () => {
      const { numeroPedido, ...sem } = validBody;
      expect((await request(app).post('/order').send(sem)).status).toBe(400);
    });

    it('retorna 400 quando valorTotal é negativo', async () => {
      expect((await request(app).post('/order').send({ ...validBody, valorTotal: -1 })).status).toBe(400);
    });

    it('retorna 400 quando dataCriacao é inválida', async () => {
      expect((await request(app).post('/order').send({ ...validBody, dataCriacao: 'invalida' })).status).toBe(400);
    });
  });

  describe('GET /order/:numeroPedido', () => {
    beforeEach(async () => { await request(app).post('/order').send(validBody); });

    it('retorna 200 e o pedido', async () => {
      const res = await request(app).get('/order/v10089016vdb');
      expect(res.status).toBe(200);
      expect(res.body.orderId).toBe('v10089016vdb');
    });

    it('retorna itens corretamente', async () => {
      const res = await request(app).get('/order/v10089016vdb');
      expect(res.body.items).toHaveLength(1);
      expect(res.body.items[0]).toMatchObject({ productId: 2434, quantity: 1, price: 1000 });
    });

    it('retorna 404 quando não existe', async () => {
      const res = await request(app).get('/order/nao-existe');
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('erro');
    });
  });

  describe('GET /order/list', () => {
    it('retorna array vazio quando sem pedidos', async () => {
      const res = await request(app).get('/order/list');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('retorna todos os pedidos', async () => {
      await request(app).post('/order').send(validBody);
      await request(app).post('/order').send({ ...validBody, numeroPedido: 'order-2' });
      const res = await request(app).get('/order/list');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });
  });

  describe('PUT /order/:numeroPedido', () => {
    beforeEach(async () => { await request(app).post('/order').send(validBody); });

    it('retorna 200 e pedido atualizado', async () => {
      const res = await request(app).put('/order/v10089016vdb').send({ ...validBody, valorTotal: 99999 });
      expect(res.status).toBe(200);
      expect(res.body.value).toBe(99999);
    });

    it('persiste atualização no banco', async () => {
      await request(app).put('/order/v10089016vdb').send({ ...validBody, valorTotal: 55555 });
      const res = await request(app).get('/order/v10089016vdb');
      expect(res.body.value).toBe(55555);
    });

    it('retorna 404 quando não existe', async () => {
      expect((await request(app).put('/order/nao-existe').send(validBody)).status).toBe(404);
    });

    it('retorna 400 quando body inválido', async () => {
      expect((await request(app).put('/order/v10089016vdb').send({ ...validBody, items: [] })).status).toBe(400);
    });
  });

  describe('DELETE /order/:numeroPedido', () => {
    beforeEach(async () => { await request(app).post('/order').send(validBody); });

    it('retorna 200 e mensagem de confirmação', async () => {
      const res = await request(app).delete('/order/v10089016vdb');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('mensagem');
    });

    it('remove pedido do banco', async () => {
      await request(app).delete('/order/v10089016vdb');
      expect((await request(app).get('/order/v10089016vdb')).status).toBe(404);
    });

    it('retorna 404 quando não existe', async () => {
      expect((await request(app).delete('/order/nao-existe')).status).toBe(404);
    });
  });
});
