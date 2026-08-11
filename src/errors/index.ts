export class AppError extends Error{
  constructor(message:string){
    super(message)
    this.name =new.target.name;
  }
}

export class ValidationError extends AppError {}
export class AuthenticationError extends AppError {}
export class NetworkError extends AppError {}
export class GitHubAPIError extends AppError {
    constructor(
        message:string,
        public readonly status: number,
        public readonly resource?: string
    ){super(message)}
}

export function toUserMessage(error: unknown): string {
  if (error instanceof ValidationError) {
    return `Los datos enviados no son válidos: ${error.message}`;
  }

  if (error instanceof AuthenticationError) {
    return "No fue posible autenticarte con GitHub. Verifica que GITHUB_TOKEN esté configurado y sea válido.";
  }

  if (error instanceof NetworkError) {
    return "No se pudo conectar con GitHub. Verifica tu conexión e intenta de nuevo.";
  }

  if (error instanceof GitHubAPIError) {
    const resource = error.resource ?? "recurso solicitado";

    if (error.status === 404) {
      return `El ${resource} no fue encontrado. Verifica el nombre e intenta de nuevo.`;
    }

    if (error.status === 403) {
      return `No tienes permisos para realizar esta operación sobre el ${resource}.`;
    }

    if (error.status === 429) {
      return "GitHub alcanzó su límite de solicitudes. Espera un momento e intenta de nuevo.";
    }

    return `GitHub no pudo completar la operación sobre el ${resource}. Intenta de nuevo más tarde.`;
  }

  return "Ocurrió un error inesperado. Intenta de nuevo más tarde.";
}