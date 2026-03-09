const GetOrderUseCase    = require('../../../application/order/use-cases/GetOrderUseCase');
const CreateOrderUseCase = require('../../../application/order/use-cases/CreateOrderUseCase');
const MockOrderRepository = require('../../helpers/MockOrderRepository');
const { validOrderBody }  = require('../../helpers/fixtures');

describe('GetOrderUseCase', () => {
  let getUseCase, repo;
  beforeEach(async () => {
    repo = new MockOrderRepository();
    await new CreateOrderUseCase(repo).execute(validOrderBody);
    getUseCase = new GetOrderUseCase(repo);
  });

  it('retorna pedido existente', async () => {
    const order = await getUseCase.execute('v10089015vdb-01');
    expect(order).toBeDefined();
  });

  it('lança AppError 404 para pedido inexistente', async () => {
    await expect(getUseCase.execute('INEXISTENTE')).rejects.toMatchObject({ statusCode: 404 });
  });
});
