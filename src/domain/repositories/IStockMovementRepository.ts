/**
 * IStockMovementRepository — repository interface for StockMovement records.
 *
 * StockMovements are append-only audit records, so this repository
 * intentionally exposes no update or delete operation.
 *
 * Layer: domain — no external imports.
 */

import type { StockMovement } from "../entities/StockMovement";
import type { ProductId } from "../value-objects/ProductId";

export interface IStockMovementRepository {
  /** Persist a new movement record. */
  save(movement: StockMovement): Promise<void>;

  /** Retrieve all movements for a given product, ordered by occurrence. */
  findByProductId(productId: ProductId): Promise<StockMovement[]>;
}
