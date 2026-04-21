/**
 * IIdGenerator — port interface for generating unique identifiers.
 *
 * Keeping ID generation behind an interface lets the domain and
 * application layers remain agnostic of the concrete strategy (UUID v4,
 * CUID, nano-id, etc.), which lives in infrastructure.
 *
 * Layer: application
 */

export interface IIdGenerator {
  generate(): string;
}
