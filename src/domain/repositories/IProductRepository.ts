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
import type { Sku } from "../value-objects/Sku";

export interface IProductRepository {
  /** Persist a new product. Throws if a product with the same ID already exists. */
  save(product: Product): Promise<void>;

  /** Retrieve a product by its identity. Returns null if not found. */
  findById(id: ProductId): Promise<Product | null>;

  /** Retrieve a product by its SKU. Returns null if not found. */
  findBySku(sku: Sku): Promise<Product | null>;
}
