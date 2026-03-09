const DeleteOrderUseCase = require('../../../application/order/use-cases/DeleteOrderUseCase');
const CreateOrderUseCase = require('../../../application/order/use-cases/CreateOrderUseCase');
const MockOrderRepository = require('../../helpers/MockOrderRepository');
const { validOrderBody }  = require('../../helpers/fixtures');

describe('DeleteOrderUseCase', () => {
  let deleteUseCase, repo;
  beforeEach(async () => {
    repo = new MockOrderRepository();
    await new CreateOrderUseCase(repo).execute(validOrderBody);
    deleteUseCase = new DeleteOrderUseCase(repo);
  });

  it('deleta pedido e retorna mensagem', async () => {
    const result = await deleteUseCase.execute('v10089015vdb-01');
    expect(result.mensagem).toMatch(/deletado/i);
  });

  it('lança AppError 404 para pedido inexistente', async () => {
    await expect(deleteUseCase.execute('INEXISTENTE')).rejects.toMatchObject({ statusCode: 404 });
  });
});
