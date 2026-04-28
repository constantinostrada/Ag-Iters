/**
 * IProductRepository — repository interface for the Product aggregate.
 *
 * Describes WHAT persistence operations are needed without specifying
 * HOW they are implemented. Concrete implementations live in
 * src/infrastructure/repositories/.
 *
 * Layer: domain — no external imports.
 */

import type { Product } from "../entities/Product";
import type { ProductId } from "../value-objects/ProductId";

export interface ProductListFilter {
  /**
   * Free-text search matched (case-insensitive, substring) against
   * both product name and SKU. Trimmed by the caller; a blank string
   * is treated as "no filter".
   */
  search?: string;
}

export interface IProductRepository {
  /** Persist a new product. Throws if a product with the same ID already exists. */
  save(product: Product): Promise<void>;

  /** Retrieve a product by its identity. Returns null if not found. */
  findById(id: ProductId): Promise<Product | null>;

  /** Retrieve all products, optionally filtered. */
  findAll(filter?: ProductListFilter): Promise<Product[]>;
}
