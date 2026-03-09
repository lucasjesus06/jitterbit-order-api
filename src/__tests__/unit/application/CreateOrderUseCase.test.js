const CreateOrderUseCase = require('../../../application/order/use-cases/CreateOrderUseCase');
const MockOrderRepository = require('../../helpers/MockOrderRepository');
const { validOrderBody }  = require('../../helpers/fixtures');
const AppError = require('../../../domain/shared/AppError');

describe('CreateOrderUseCase', () => {
  let useCase, repo;
  beforeEach(() => { repo = new MockOrderRepository(); useCase = new CreateOrderUseCase(repo); });

  it('cria pedido com sucesso e retorna JSON mapeado', async () => {
    const result = await useCase.execute(validOrderBody);
    expect(result.orderId).toBe('v10089015vdb-01');
    expect(result.value).toBe(10000);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].productId).toBe(2434);
  });

  it('lança AppError 409 para pedido duplicado', async () => {
    await useCase.execute(validOrderBody);
    await expect(useCase.execute(validOrderBody)).rejects.toMatchObject({ statusCode: 409 });
  });

  it('lança AppError 400 para body inválido', async () => {
    await expect(useCase.execute({ valorTotal: 100 })).rejects.toThrow(AppError);
  });
});
