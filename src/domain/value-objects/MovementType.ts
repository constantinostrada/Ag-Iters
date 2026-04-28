/**
 * MovementType — value object representing the direction of a stock movement.
 *
 * ENTRADA (inbound) increases stock; SALIDA (outbound) decreases it.
 * Mirrors the ItemStatus pattern: a plain enum because movement types are
 * a fixed, exhaustive set of string literals with no behaviour of their own.
 *
 * Layer: domain — no external imports.
 */

export enum MovementType {
  Entrada = "ENTRADA",
  Salida = "SALIDA",
}

/** Type-guard: asserts that a raw string is a valid MovementType. */
export function isMovementType(value: unknown): value is MovementType {
  return Object.values(MovementType).includes(value as MovementType);
}
