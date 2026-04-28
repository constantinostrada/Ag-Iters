/**
 * ProductId — strongly-typed identifier value object for Product.
 *
 * Wraps a plain string identifier so that the type system prevents
 * accidental mixing with IDs of other aggregates (e.g., ItemId).
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";

export class ProductId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): ProductId {
    if (!value || value.trim().length === 0) {
      throw new DomainException("ProductId cannot be blank.");
    }
    return new ProductId(value.trim());
  }

  get value(): string {
    return this._value;
  }

  equals(other: ProductId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
