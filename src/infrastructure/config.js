module.exports = {
  JWT_SECRET:     process.env.JWT_SECRET     || 'jitterbit-secret-dev',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  PORT:           process.env.PORT           || 3000,
  DB_PATH:        process.env.DB_PATH        || 'orders.db'
};
