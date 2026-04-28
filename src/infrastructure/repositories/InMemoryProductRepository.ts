/**
 * InMemoryProductRepository — in-memory implementation of IProductRepository.
 *
 * Useful for development, tests, and as a reference for real DB
 * implementations. Stores Products in a plain Map and ships with
 * deterministic seed data so the list endpoint returns something
 * meaningful from the first request.
 *
 * Rules followed:
 *  - Implements the domain-defined IProductRepository interface.
 *  - Maps raw storage to domain entities on read (reconstitute pattern).
 *  - No business logic lives here — only I/O and filtering.
 *
 * Layer: infrastructure (may import from domain and application)
 */

import { Product } from "@/domain/entities/Product";
import { ProductId } from "@/domain/value-objects/ProductId";
import type {
  IProductRepository,
  ProductListFilter,
} from "@/domain/repositories/IProductRepository";

// ─── Seed data ───────────────────────────────────────────────────────────────
// Deterministic demo stock so the API is immediately useful in dev.
// Replace with a real persistence adapter when wiring the DB.

interface SeedRow {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

const SEED_PRODUCTS: readonly SeedRow[] = [
  { id: "prd-001", name: "Yerba Mate Tradicional 1kg", sku: "YRB-TRD-1K", price: 3500, quantity: 42 },
  { id: "prd-002", name: "Bombilla de Alpaca", sku: "BMB-ALP-01", price: 4800, quantity: 15 },
  { id: "prd-003", name: "Mate Camionero de Madera", sku: "MAT-CAM-WD", price: 6200, quantity: 8 },
  { id: "prd-004", name: "Termo Acero Inoxidable 1L", sku: "TRM-ACR-1L", price: 18500, quantity: 23 },
  { id: "prd-005", name: "Azúcar Mascabo 500g", sku: "AZC-MSC-500", price: 1800, quantity: 60 },
  { id: "prd-006", name: "Café Molido Premium 250g", sku: "CAF-PRM-250", price: 4200, quantity: 0 },
  { id: "prd-007", name: "Té Verde en Hebras 100g", sku: "TEE-VRD-100", price: 2900, quantity: 34 },
] as const;

export class InMemoryProductRepository implements IProductRepository {
  private readonly store = new Map<string, Product>();

  constructor(seed: readonly SeedRow[] = SEED_PRODUCTS) {
    for (const row of seed) {
      const product = Product.create({
        id: ProductId.create(row.id),
        name: row.name,
        sku: row.sku,
        price: row.price,
        quantity: row.quantity,
      });
      this.store.set(product.id.value, product);
    }
  }

  async save(product: Product): Promise<void> {
    if (this.store.has(product.id.value)) {
      throw new Error(`Product with id "${product.id.value}" already exists.`);
    }
    this.store.set(product.id.value, product);
  }

  async findById(id: ProductId): Promise<Product | null> {
    return this.store.get(id.value) ?? null;
  }

  async findAll(filter?: ProductListFilter): Promise<Product[]> {
    const all = Array.from(this.store.values());

    const search = filter?.search?.trim().toLowerCase();
    if (!search) {
      return all;
    }

    return all.filter(
      (product) =>
        product.name.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search),
    );
  }

  /** Utility for tests — wipes all records. */
  clear(): void {
    this.store.clear();
  }
}
