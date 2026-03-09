/**
 * Documentação Swagger/OpenAPI da Orders API.
 * Acessível em: GET /docs
 * Gerado inline sem dependência de swagger-ui-express para manter instalação simples.
 */

/** Especificação OpenAPI 3.0 completa */
const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Orders API',
    version: '1.0.0',
    description: 'API REST para gerenciamento de pedidos — Desafio Jitterbit Professional Services'
  },
  servers: [{ url: 'http://localhost:3000', description: 'Servidor local' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT obtido via POST /auth/login'
      }
    },
    schemas: {
      OrderInput: {
        type: 'object',
        required: ['numeroPedido', 'valorTotal', 'dataCriacao', 'items'],
        properties: {
          numeroPedido: { type: 'string', example: 'v10089015vdb-01' },
          valorTotal:   { type: 'number', example: 10000 },
          dataCriacao:  { type: 'string', format: 'date-time', example: '2023-07-19T12:24:11.529Z' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['idItem', 'quantidadeItem', 'valorItem'],
              properties: {
                idItem:         { type: 'string',  example: '2434' },
                quantidadeItem: { type: 'integer', example: 1 },
                valorItem:      { type: 'number',  example: 1000 }
              }
            }
          }
        }
      },
      OrderOutput: {
        type: 'object',
        properties: {
          orderId:      { type: 'string',  example: 'v10089015vdb-01' },
          value:        { type: 'number',  example: 10000 },
          creationDate: { type: 'string',  example: '2023-07-19T12:24:11.529Z' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                productId: { type: 'integer', example: 2434 },
                quantity:  { type: 'integer', example: 1 },
                price:     { type: 'number',  example: 1000 }
              }
            }
          }
        }
      },
      AuthInput: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string',  example: 'admin' },
          password: { type: 'string',  example: '123456' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          erro: { type: 'string', example: 'Mensagem de erro.' }
        }
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrar novo usuário',
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/AuthInput' } } } },
        responses: {
          201: { description: 'Usuário criado com sucesso' },
          409: { description: 'Username já existe', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } }
        }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Fazer login e obter token JWT',
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/AuthInput' } } } },
        responses: {
          200: { description: 'Token JWT', content: { 'application/json': { schema: { type: 'object', properties: { token: { type: 'string' } } } } } },
          401: { description: 'Credenciais inválidas', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } }
        }
      }
    },
    '/order': {
      post: {
        tags: ['Orders'],
        summary: 'Criar novo pedido',
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/OrderInput' } } } },
        responses: {
          201: { description: 'Pedido criado', content: { 'application/json': { schema: { '$ref': '#/components/schemas/OrderOutput' } } } },
          400: { description: 'Dados inválidos' },
          401: { description: 'Não autorizado' },
          409: { description: 'Pedido já existe' }
        }
      }
    },
    '/order/list': {
      get: {
        tags: ['Orders'],
        summary: 'Listar todos os pedidos',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Lista de pedidos', content: { 'application/json': { schema: { type: 'array', items: { '$ref': '#/components/schemas/OrderOutput' } } } } },
          401: { description: 'Não autorizado' }
        }
      }
    },
    '/order/{numeroPedido}': {
      get: {
        tags: ['Orders'],
        summary: 'Buscar pedido por ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'numeroPedido', required: true, schema: { type: 'string' }, example: 'v10089015vdb-01' }],
        responses: {
          200: { description: 'Pedido encontrado', content: { 'application/json': { schema: { '$ref': '#/components/schemas/OrderOutput' } } } },
          401: { description: 'Não autorizado' },
          404: { description: 'Pedido não encontrado' }
        }
      },
      put: {
        tags: ['Orders'],
        summary: 'Atualizar pedido',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'numeroPedido', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { '$ref': '#/components/schemas/OrderInput' } } } },
        responses: {
          200: { description: 'Pedido atualizado', content: { 'application/json': { schema: { '$ref': '#/components/schemas/OrderOutput' } } } },
          401: { description: 'Não autorizado' },
          404: { description: 'Pedido não encontrado' }
        }
      },
      delete: {
        tags: ['Orders'],
        summary: 'Deletar pedido',
        security: [{ bearerAuth: [] }],
        parameters: [{ in: 'path', name: 'numeroPedido', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Pedido deletado' },
          401: { description: 'Não autorizado' },
          404: { description: 'Pedido não encontrado' }
        }
      }
    }
  }
};

const express = require('express');

function swaggerRoutes() {
  const router = express.Router();

  // Retorna o JSON da spec (usado pelo Swagger UI)
  router.get('/swagger.json', (req, res) => res.json(swaggerSpec));

  // Swagger UI embutido via CDN — sem dependência de pacote npm
  router.get('/', (req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.send(`<!DOCTYPE html>
<html>
<head>
  <title>Orders API — Swagger UI</title>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
<div id="swagger-ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>
  SwaggerUIBundle({
    url: '/docs/swagger.json',
    dom_id: '#swagger-ui',
    presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
    layout: 'BaseLayout',
    deepLinking: true
  });
</script>
</body>
</html>`);
  });

  return router;
}

module.exports = swaggerRoutes;
