const RegisterUseCase   = require('../../../application/auth/use-cases/RegisterUseCase');
const LoginUseCase      = require('../../../application/auth/use-cases/LoginUseCase');
const MockUserRepository = require('../../helpers/MockUserRepository');

describe('Auth Use Cases', () => {
  let repo, register, login;
  beforeEach(() => {
    repo     = new MockUserRepository();
    register = new RegisterUseCase(repo);
    login    = new LoginUseCase(repo);
  });

  it('RegisterUseCase — cria usuário com sucesso', async () => {
    const result = await register.execute({ username: 'u', password: 'p' });
    expect(result.mensagem).toMatch(/sucesso/i);
  });

  it('RegisterUseCase — lança 409 para username duplicado', async () => {
    await register.execute({ username: 'u', password: 'p' });
    await expect(register.execute({ username: 'u', password: 'p' })).rejects.toMatchObject({ statusCode: 409 });
  });

  it('RegisterUseCase — lança 400 se username ausente', async () => {
    await expect(register.execute({ password: 'p' })).rejects.toMatchObject({ statusCode: 400 });
  });

  it('LoginUseCase — retorna token JWT após login válido', async () => {
    await register.execute({ username: 'u', password: 'p' });
    const result = await login.execute({ username: 'u', password: 'p' });
    expect(result).toHaveProperty('token');
  });

  it('LoginUseCase — lança 401 para senha errada', async () => {
    await register.execute({ username: 'u', password: 'p' });
    await expect(login.execute({ username: 'u', password: 'errada' })).rejects.toMatchObject({ statusCode: 401 });
  });

  it('LoginUseCase — lança 401 para usuário inexistente', async () => {
    await expect(login.execute({ username: 'naoexiste', password: 'p' })).rejects.toMatchObject({ statusCode: 401 });
  });
});
