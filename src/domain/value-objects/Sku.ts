/**
 * Sku — value object representing a product's stock-keeping unit.
 *
 * An SKU is a business identifier (distinct from the internal ProductId)
 * used by operators, suppliers, and integrations. It must be non-blank
 * and reasonably bounded in length. Equality is case-insensitive so that
 * "abc-123" and "ABC-123" are considered the same SKU — uniqueness is
 * ultimately enforced by the repository.
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";

const MAX_SKU_LENGTH = 64;

export class Sku {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): Sku {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new DomainException("SKU cannot be blank.");
    }
    const trimmed = value.trim();
    if (trimmed.length > MAX_SKU_LENGTH) {
      throw new DomainException(
        `SKU cannot exceed ${MAX_SKU_LENGTH} characters.`,
      );
    }
    // Normalise to uppercase so lookups are case-insensitive.
    return new Sku(trimmed.toUpperCase());
  }

  get value(): string {
    return this._value;
  }

  equals(other: Sku): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
