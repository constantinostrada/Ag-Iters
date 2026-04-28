/**
 * InMemoryProductRepository — in-memory implementation of IProductRepository.
 *
 * Mirrors InMemoryItemRepository: stores aggregates in a plain Map and
 * contains no business logic — only I/O.
 *
 * Layer: infrastructure (may import from domain and application)
 */

import { Product } from "@/domain/entities/Product";
import type { ProductId } from "@/domain/value-objects/ProductId";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";

export class InMemoryProductRepository implements IProductRepository {
  private readonly store = new Map<string, Product>();

  async save(product: Product): Promise<void> {
    if (this.store.has(product.id.value)) {
      throw new Error(`Product with id "${product.id.value}" already exists.`);
    }
    this.store.set(product.id.value, product);
  }

  async update(product: Product): Promise<void> {
    if (!this.store.has(product.id.value)) {
      throw new Error(`Product with id "${product.id.value}" does not exist.`);
    }
    this.store.set(product.id.value, product);
  }

  async findById(id: ProductId): Promise<Product | null> {
    return this.store.get(id.value) ?? null;
  }

  async findAll(): Promise<Product[]> {
    return Array.from(this.store.values());
  }

  /** Utility for tests — wipes all records. */
  clear(): void {
    this.store.clear();
  }
}
