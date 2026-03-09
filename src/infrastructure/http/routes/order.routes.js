const express        = require('express');
const authMiddleware = require('../middlewares/authMiddleware');

function orderRoutes(orderController) {
  const router = express.Router();
  router.use(authMiddleware);
  router.post('/',                (req, res, next) => orderController.create(req, res, next));
  router.get('/list',             (req, res, next) => orderController.list(req, res, next));
  router.get('/:numeroPedido',    (req, res, next) => orderController.getById(req, res, next));
  router.put('/:numeroPedido',    (req, res, next) => orderController.update(req, res, next));
  router.delete('/:numeroPedido', (req, res, next) => orderController.delete(req, res, next));
  return router;
}

module.exports = orderRoutes;
