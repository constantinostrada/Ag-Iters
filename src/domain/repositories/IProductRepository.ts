/**
 * IProductRepository — repository interface for the Product aggregate.
 *
 * Defines WHAT persistence operations the application needs. Concrete
 * implementations live in src/infrastructure/repositories/.
 *
 * Layer: domain — no external imports.
 */

import type { Product } from "../entities/Product";
import type { ProductId } from "../value-objects/ProductId";

export interface IProductRepository {
  /** Persist a new product. Throws if a product with the same ID already exists. */
  save(product: Product): Promise<void>;

  /** Overwrite an existing product's persisted state. */
  update(product: Product): Promise<void>;

  /** Retrieve a product by its identity. Returns null if not found. */
  findById(id: ProductId): Promise<Product | null>;

  /** Retrieve all products. */
  findAll(): Promise<Product[]>;
}
