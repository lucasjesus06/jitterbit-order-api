/** Dados de pedido válido para reuso nos testes */
const validOrderBody = {
  numeroPedido: 'v10089015vdb-01',
  valorTotal:   10000,
  dataCriacao:  '2023-07-19T12:24:11.529Z',
  items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }]
};

const validOrderBody2 = {
  numeroPedido: 'v10089015vdb-02',
  valorTotal:   5000,
  dataCriacao:  '2023-08-01T10:00:00.000Z',
  items: [{ idItem: '1111', quantidadeItem: 2, valorItem: 2500 }]
};

module.exports = { validOrderBody, validOrderBody2 };
