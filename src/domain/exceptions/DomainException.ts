/**
 * DomainException — base class for all domain-layer errors.
 *
 * Application and interface layers catch this type to distinguish
 * expected business-rule violations from unexpected runtime errors.
 *
 * Layer: domain — no external imports.
 */

export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainException";

    // Maintains proper prototype chain in TypeScript → ES5 transpilation.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
