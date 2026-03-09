const ListOrdersUseCase  = require('../../../application/order/use-cases/ListOrdersUseCase');
const CreateOrderUseCase = require('../../../application/order/use-cases/CreateOrderUseCase');
const MockOrderRepository = require('../../helpers/MockOrderRepository');
const { validOrderBody, validOrderBody2 } = require('../../helpers/fixtures');

describe('ListOrdersUseCase', () => {
  let listUseCase, repo;
  beforeEach(async () => {
    repo = new MockOrderRepository();
    await new CreateOrderUseCase(repo).execute(validOrderBody);
    await new CreateOrderUseCase(repo).execute(validOrderBody2);
    listUseCase = new ListOrdersUseCase(repo);
  });

  it('retorna pedidos com estrutura de paginação', async () => {
    const result = await listUseCase.execute();
    expect(result).toHaveProperty('data');
    expect(result).toHaveProperty('pagination');
    expect(result.data).toHaveLength(2);
    expect(result.pagination.total).toBe(2);
  });

  it('respeita limit e page', async () => {
    const result = await listUseCase.execute({ page: 1, limit: 1 });
    expect(result.data).toHaveLength(1);
    expect(result.pagination.totalPages).toBe(2);
  });

  it('page 2 retorna segundo pedido', async () => {
    const result = await listUseCase.execute({ page: 2, limit: 1 });
    expect(result.data).toHaveLength(1);
  });
});
