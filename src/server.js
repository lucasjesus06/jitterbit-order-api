/**
 * Ponto de entrada da aplicação.
 * Inicializa o banco de dados e sobe o servidor HTTP.
 */
const createApp = require('./infrastructure/http/app');
const { PORT, DB_PATH } = require('./infrastructure/config');

createApp(DB_PATH).then(app => {
  app.listen(PORT, () => {
    console.log(`\n API rodando em http://localhost:${PORT}`);
    console.log(` Swagger:  http://localhost:${PORT}/docs`);
    console.log(` Auth:     POST /auth/register  |  POST /auth/login`);
    console.log(` Orders:   /order\n`);
  });
}).catch(err => {
  console.error('Erro ao iniciar a aplicação:', err);
  process.exit(1);
});
