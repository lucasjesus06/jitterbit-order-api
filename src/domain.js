/**
 * =============================================================================
 * CAMADA DE DOMÍNIO
 * Entidades, regras de negócio e interfaces de repositório.
 * Sem dependências externas — lógica pura de negócio.
 * =============================================================================
 */

// ---------------------------------------------------------------------------
// AppError — erro esperado com statusCode HTTP
// ---------------------------------------------------------------------------
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

// ---------------------------------------------------------------------------
// DTO de entrada — define e valida o formato do body recebido
// ---------------------------------------------------------------------------

/**
 * DTO para criação/atualização de pedido.
 * Recebe o body no formato PT-BR e expõe os campos já mapeados para EN.
 */
class OrderRequestDTO {
  constructor(body) {
    // Valida presença dos campos obrigatórios antes de qualquer acesso
    if (!body || typeof body !== 'object')
      throw new AppError('Body da requisição inválido ou ausente.', 400);

    const { numeroPedido, valorTotal, dataCriacao, items } = body;

    if (!numeroPedido || typeof numeroPedido !== 'string')
      throw new AppError('numeroPedido é obrigatório e deve ser string.', 400);
    if (valorTotal === undefined || valorTotal === null || isNaN(Number(valorTotal)))
      throw new AppError('valorTotal é obrigatório e deve ser número.', 400);
    if (!dataCriacao || isNaN(new Date(dataCriacao).getTime()))
      throw new AppError('dataCriacao é obrigatório e deve ser data ISO válida.', 400);
    if (!Array.isArray(items) || items.length === 0)
      throw new AppError('items é obrigatório e deve ser array não vazio.', 400);

    // Campos mapeados (EN) prontos para uso
    this.orderId      = numeroPedido;
    this.value        = Number(valorTotal);
    this.creationDate = new Date(dataCriacao).toISOString();
    this.items        = items.map((i, idx) => {
      if (!i.idItem)
        throw new AppError(`items[${idx}].idItem é obrigatório.`, 400);
      if (!i.quantidadeItem || i.quantidadeItem <= 0)
        throw new AppError(`items[${idx}].quantidadeItem deve ser maior que zero.`, 400);
      if (i.valorItem === undefined || i.valorItem < 0)
        throw new AppError(`items[${idx}].valorItem deve ser não negativo.`, 400);
      return {
        productId: Number(i.idItem),
        quantity:  Number(i.quantidadeItem),
        price:     Number(i.valorItem)
      };
    });
  }
}

/**
 * DTO para registro/login de usuário.
 * Lê os campos do body e valida presença e tipo.
 */
class AuthRequestDTO {
  constructor(body) {
    if (!body || typeof body !== 'object')
      throw new AppError('Body da requisição inválido ou ausente.', 400);

    // Leitura explícita — sem desestruturação para evitar problema com body vazio
    const username = body['username'];
    const password = body['password'];

    if (!username || typeof username !== 'string' || username.trim() === '')
      throw new AppError('username é obrigatório.', 400);
    if (!password || typeof password !== 'string' || password.trim() === '')
      throw new AppError('password é obrigatório.', 400);

    this.username = username.trim();
    this.password = password;
  }
}

module.exports = { AppError, OrderRequestDTO, AuthRequestDTO };
