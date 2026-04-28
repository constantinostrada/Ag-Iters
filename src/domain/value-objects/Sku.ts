/**
 * Sku — value object for a Product's stock-keeping unit.
 *
 * A SKU is a short, human-readable identifier used to look up a product
 * in inventory. It must be non-blank, bounded in length, and restricted
 * to a safe character set so it can be compared case-insensitively
 * without surprises.
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";

const SKU_PATTERN = /^[A-Za-z0-9._-]+$/;

export class Sku {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): Sku {
    if (typeof value !== "string") {
      throw new DomainException("SKU must be a string.");
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      throw new DomainException("SKU cannot be blank.");
    }
    if (trimmed.length > 64) {
      throw new DomainException("SKU cannot exceed 64 characters.");
    }
    if (!SKU_PATTERN.test(trimmed)) {
      throw new DomainException(
        "SKU may only contain letters, numbers, dots, dashes and underscores.",
      );
    }
    // Store normalized (uppercase) for case-insensitive uniqueness.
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
