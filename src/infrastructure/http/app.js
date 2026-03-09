/**
 * Factory da aplicação Express.
 * Monta todas as dependências via injeção e registra as rotas.
 */
const express = require('express');

const createDb               = require('../database/db');
const SQLiteOrderRepository  = require('../repositories/SQLiteOrderRepository');
const SQLiteUserRepository   = require('../repositories/SQLiteUserRepository');

const CreateOrderUseCase = require('../../application/order/use-cases/CreateOrderUseCase');
const GetOrderUseCase    = require('../../application/order/use-cases/GetOrderUseCase');
const ListOrdersUseCase  = require('../../application/order/use-cases/ListOrdersUseCase');
const UpdateOrderUseCase = require('../../application/order/use-cases/UpdateOrderUseCase');
const DeleteOrderUseCase = require('../../application/order/use-cases/DeleteOrderUseCase');
const RegisterUseCase    = require('../../application/auth/use-cases/RegisterUseCase');
const LoginUseCase       = require('../../application/auth/use-cases/LoginUseCase');

const OrderController = require('./controllers/OrderController');
const AuthController  = require('./controllers/AuthController');
const orderRoutes     = require('./routes/order.routes');
const authRoutes      = require('./routes/auth.routes');
const swaggerRoutes   = require('./routes/swagger');
const errorHandler    = require('./middlewares/errorHandler');

async function createApp(dbPath) {
  const { db, persist } = await createDb(dbPath);

  const orderRepo = new SQLiteOrderRepository(db, persist);
  const userRepo  = new SQLiteUserRepository(db, persist);

  const orderController = new OrderController({
    createOrderUseCase: new CreateOrderUseCase(orderRepo),
    getOrderUseCase:    new GetOrderUseCase(orderRepo),
    listOrdersUseCase:  new ListOrdersUseCase(orderRepo),
    updateOrderUseCase: new UpdateOrderUseCase(orderRepo),
    deleteOrderUseCase: new DeleteOrderUseCase(orderRepo)
  });

  const authController = new AuthController({
    registerUseCase: new RegisterUseCase(userRepo),
    loginUseCase:    new LoginUseCase(userRepo)
  });

  const app = express();

  // Parse de JSON — aceita qualquer Content-Type para maior compatibilidade
  app.use(express.json({ type: '*/*' }));
  app.use(express.urlencoded({ extended: true }));

  // Rotas públicas
  app.use('/auth', authRoutes(authController));
  app.use('/docs', swaggerRoutes());

  // Rotas protegidas por JWT
  app.use('/order', orderRoutes(orderController));

  // Handler global de erros — deve ser o último middleware
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
