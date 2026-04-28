/**
 * IProductRepository — persistence contract for the Product aggregate.
 *
 * Declares WHAT is needed without specifying HOW.  Concrete implementations
 * live in src/infrastructure/repositories/.
 *
 * Layer: domain — no external imports.
 */

import type { Product } from "../entities/Product";
import type { ProductId } from "../value-objects/ProductId";
import type { Sku } from "../value-objects/Sku";

export interface IProductRepository {
  /** Persist a new product. Throws if the ID already exists. */
  save(product: Product): Promise<void>;

  /** Retrieve a product by its identity. Returns null if not found. */
  findById(id: ProductId): Promise<Product | null>;

  /** Retrieve a product by its SKU (case-insensitive via Sku value object). */
  findBySku(sku: Sku): Promise<Product | null>;

  /**
   * Retrieve all products, ordered by creation date descending so that
   * the newest product appears first in listings.
   */
  findAll(): Promise<Product[]>;
}
