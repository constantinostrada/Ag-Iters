/**
 * ItemStatus — value object representing the lifecycle state of an Item.
 *
 * Using a plain enum (rather than a class) is intentional: the status
 * is a fixed, exhaustive set of string literals that carry no behaviour
 * of their own — the entity enforces valid transitions.
 *
 * Layer: domain — no external imports.
 */

export enum ItemStatus {
  Pending = "PENDING",
  Active = "ACTIVE",
  Completed = "COMPLETED",
  Archived = "ARCHIVED",
}

/** Type-guard: asserts that a raw string is a valid ItemStatus. */
export function isItemStatus(value: unknown): value is ItemStatus {
  return Object.values(ItemStatus).includes(value as ItemStatus);
}
