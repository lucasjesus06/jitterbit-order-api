class AuthController {
  constructor({ registerUseCase, loginUseCase }) {
    this.registerUseCase = registerUseCase;
    this.loginUseCase    = loginUseCase;
  }

  async register(req, res, next) {
    try {
      const result = await this.registerUseCase.execute(req.body);
      return res.status(201).json(result);
    } catch (err) { next(err); }
  }

  async login(req, res, next) {
    try {
      const result = await this.loginUseCase.execute(req.body);
      return res.status(200).json(result);
    } catch (err) { next(err); }
  }
}

module.exports = AuthController;
