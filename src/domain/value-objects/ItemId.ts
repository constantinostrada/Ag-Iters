/**
 * ItemId — strongly-typed identifier value object.
 *
 * Wraps a plain string UUID so that the type system enforces we never
 * accidentally mix up IDs from different entity types.
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";

export class ItemId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  static create(value: string): ItemId {
    if (!value || value.trim().length === 0) {
      throw new DomainException("ItemId cannot be blank.");
    }
    // Accept any non-empty string; callers may pass a UUID or short slug.
    return new ItemId(value.trim());
  }

  get value(): string {
    return this._value;
  }

  equals(other: ItemId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
