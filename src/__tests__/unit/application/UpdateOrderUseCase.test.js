const UpdateOrderUseCase = require('../../../application/order/use-cases/UpdateOrderUseCase');
const CreateOrderUseCase = require('../../../application/order/use-cases/CreateOrderUseCase');
const MockOrderRepository = require('../../helpers/MockOrderRepository');
const { validOrderBody }  = require('../../helpers/fixtures');

describe('UpdateOrderUseCase', () => {
  let updateUseCase, repo;
  beforeEach(async () => {
    repo = new MockOrderRepository();
    await new CreateOrderUseCase(repo).execute(validOrderBody);
    updateUseCase = new UpdateOrderUseCase(repo);
  });

  it('atualiza pedido e retorna novo valor', async () => {
    const result = await updateUseCase.execute('v10089015vdb-01', { ...validOrderBody, valorTotal: 99999 });
    expect(result.value).toBe(99999);
  });

  it('lança AppError 404 para pedido inexistente', async () => {
    await expect(updateUseCase.execute('INEXISTENTE', validOrderBody)).rejects.toMatchObject({ statusCode: 404 });
  });
});
