/**
 * StockMovementId — strongly-typed identifier value object for
 * StockMovement entries.
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";

export class StockMovementId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): StockMovementId {
    if (!value || value.trim().length === 0) {
      throw new DomainException("StockMovementId cannot be blank.");
    }
    return new StockMovementId(value.trim());
  }

  get value(): string {
    return this._value;
  }

  equals(other: StockMovementId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
