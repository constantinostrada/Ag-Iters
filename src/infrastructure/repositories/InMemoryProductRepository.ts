/**
 * InMemoryProductRepository — in-memory implementation of IProductRepository.
 *
 * Useful for development, tests, and as a reference for real DB
 * implementations. Stores Products in a plain Map keyed by ID, with a
 * secondary index from SKU → ID to support O(1) SKU lookups.
 *
 * Rules followed:
 *  - Implements the domain-defined IProductRepository interface.
 *  - No business logic lives here — only I/O.
 *
 * Layer: infrastructure (may import from domain and application)
 */

import type { Product } from "@/domain/entities/Product";
import type { ProductId } from "@/domain/value-objects/ProductId";
import type { Sku } from "@/domain/value-objects/Sku";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";

export class InMemoryProductRepository implements IProductRepository {
  private readonly byId = new Map<string, Product>();
  private readonly skuIndex = new Map<string, string>(); // sku → id

  async save(product: Product): Promise<void> {
    if (this.byId.has(product.id.value)) {
      throw new Error(`Product with id "${product.id.value}" already exists.`);
    }
    if (this.skuIndex.has(product.sku.value)) {
      // Defence-in-depth: the use case should have prevented this.
      throw new Error(`Product with sku "${product.sku.value}" already exists.`);
    }
    this.byId.set(product.id.value, product);
    this.skuIndex.set(product.sku.value, product.id.value);
  }

  async findById(id: ProductId): Promise<Product | null> {
    return this.byId.get(id.value) ?? null;
  }

  async findBySku(sku: Sku): Promise<Product | null> {
    const id = this.skuIndex.get(sku.value);
    if (id === undefined) return null;
    return this.byId.get(id) ?? null;
  }

  /** Utility for tests — wipes all records. */
  clear(): void {
    this.byId.clear();
    this.skuIndex.clear();
  }
}
