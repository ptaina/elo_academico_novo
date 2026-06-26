
export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

// classe de erro customizada que carrega o status HTTP junto com a mensagem
// assim evita usar Error genérico e permite que o controller saiba qual status devolver