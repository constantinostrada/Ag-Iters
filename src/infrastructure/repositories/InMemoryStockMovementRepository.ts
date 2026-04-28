/**
 * InMemoryStockMovementRepository — in-memory implementation of
 * IStockMovementRepository.
 *
 * Stores movements in insertion order so findByProductId can return
 * them chronologically without needing a secondary sort.
 *
 * Layer: infrastructure (may import from domain and application)
 */

import { StockMovement } from "@/domain/entities/StockMovement";
import type { ProductId } from "@/domain/value-objects/ProductId";
import type { IStockMovementRepository } from "@/domain/repositories/IStockMovementRepository";

export class InMemoryStockMovementRepository
  implements IStockMovementRepository
{
  private readonly store: StockMovement[] = [];

  async save(movement: StockMovement): Promise<void> {
    this.store.push(movement);
  }

  async findByProductId(productId: ProductId): Promise<StockMovement[]> {
    return this.store.filter((m) => m.productId.equals(productId));
  }

  /** Utility for tests — wipes all records. */
  clear(): void {
    this.store.length = 0;
  }
}
