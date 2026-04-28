/**
 * ApplicationException — base class for application-layer errors.
 *
 * Wraps domain exceptions or signals use-case-level failures (e.g.,
 * "not found", "conflict") so that the interfaces layer can map them
 * to appropriate HTTP status codes without knowing domain internals.
 *
 * Layer: application
 */

export class ApplicationException extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "ApplicationException";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundException extends ApplicationException {
  constructor(resource: string, id: string) {
    super(`${resource} with id "${id}" was not found.`, "NOT_FOUND");
    this.name = "NotFoundException";
  }
}

export class ConflictException extends ApplicationException {
  constructor(message: string) {
    super(message, "CONFLICT");
    this.name = "ConflictException";
  }
}

export class BadRequestException extends ApplicationException {
  constructor(message: string, code = "BAD_REQUEST") {
    super(message, code);
    this.name = "BadRequestException";
  }
}
