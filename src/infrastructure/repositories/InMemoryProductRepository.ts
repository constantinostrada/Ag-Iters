/**
 * InMemoryProductRepository — in-memory IProductRepository implementation.
 *
 * Designed to be swapped for a real DB adapter without touching any
 * code outside this file and the DI container.
 *
 * Layer: infrastructure (may import from domain and application)
 */

import { Product } from "@/domain/entities/Product";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";
import type { ProductId } from "@/domain/value-objects/ProductId";
import type { Sku } from "@/domain/value-objects/Sku";

export class InMemoryProductRepository implements IProductRepository {
  private readonly store = new Map<string, Product>();

  async save(product: Product): Promise<void> {
    if (this.store.has(product.id.value)) {
      throw new Error(`Product with id "${product.id.value}" already exists.`);
    }
    this.store.set(product.id.value, product);
  }

  async findById(id: ProductId): Promise<Product | null> {
    return this.store.get(id.value) ?? null;
  }

  async findBySku(sku: Sku): Promise<Product | null> {
    for (const product of this.store.values()) {
      if (product.sku.equals(sku)) {
        return product;
      }
    }
    return null;
  }

  async findAll(): Promise<Product[]> {
    // Newest first — the UI expects freshly-created products on top.
    return Array.from(this.store.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  /** Test utility — wipes all records. */
  clear(): void {
    this.store.clear();
  }
}
