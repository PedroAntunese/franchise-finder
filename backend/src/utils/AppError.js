// campo é opcional: indica qual campo do formulário causou o erro, para a tela destacá-lo.
export default class AppError extends Error {
  constructor(message, status = 500, campo) {
    super(message);
    this.status = status;
    this.campo = campo;
  }
}