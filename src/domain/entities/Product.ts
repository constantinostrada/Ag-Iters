/**
 * Product — core domain entity.
 *
 * A Product is a sellable good tracked by a unique SKU, a display name,
 * a price (stored as cents to avoid floating-point drift), and an initial
 * on-hand stock count.
 *
 * The entity owns its invariants:
 *   - name: non-blank, max 200 chars
 *   - price: non-negative, finite
 *   - stock: non-negative integer
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";
import { ProductId } from "../value-objects/ProductId";
import { Sku } from "../value-objects/Sku";

export interface ProductProps {
  id: ProductId;
  sku: Sku;
  name: string;
  priceCents: number;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Product {
  private readonly _id: ProductId;
  private readonly _sku: Sku;
  private _name: string;
  private _priceCents: number;
  private _stock: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: ProductProps) {
    this._id = props.id;
    this._sku = props.sku;
    this._name = props.name;
    this._priceCents = props.priceCents;
    this._stock = props.stock;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ────────────────────────────────────────────────────────────────

  static create(props: {
    id: ProductId;
    sku: Sku;
    name: string;
    price: number; // units (e.g. 19.99)
    stock: number;
  }): Product {
    Product.guardName(props.name);
    const priceCents = Product.guardAndConvertPrice(props.price);
    Product.guardStock(props.stock);

    const now = new Date();
    return new Product({
      id: props.id,
      sku: props.sku,
      name: props.name.trim(),
      priceCents,
      stock: props.stock,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Reconstitute a Product from persistence (skips creation-only guards). */
  static reconstitute(props: ProductProps): Product {
    return new Product(props);
  }

  // ─── Getters ────────────────────────────────────────────────────────────────

  get id(): ProductId {
    return this._id;
  }

  get sku(): Sku {
    return this._sku;
  }

  get name(): string {
    return this._name;
  }

  /** Price in cents (integer). */
  get priceCents(): number {
    return this._priceCents;
  }

  /** Price as a decimal number in major units (e.g. 19.99). */
  get price(): number {
    return this._priceCents / 100;
  }

  get stock(): number {
    return this._stock;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // ─── Guards ─────────────────────────────────────────────────────────────────

  private static guardName(name: string): void {
    if (typeof name !== "string" || name.trim().length === 0) {
      throw new DomainException("Product name cannot be blank.");
    }
    if (name.trim().length > 200) {
      throw new DomainException("Product name cannot exceed 200 characters.");
    }
  }

  private static guardAndConvertPrice(price: number): number {
    if (typeof price !== "number" || !Number.isFinite(price)) {
      throw new DomainException("Price must be a finite number.");
    }
    if (price < 0) {
      throw new DomainException("Price cannot be negative.");
    }
    // Convert to integer cents with rounding to avoid floating-point noise.
    return Math.round(price * 100);
  }

  private static guardStock(stock: number): void {
    if (typeof stock !== "number" || !Number.isFinite(stock)) {
      throw new DomainException("Stock must be a finite number.");
    }
    if (!Number.isInteger(stock)) {
      throw new DomainException("Stock must be an integer.");
    }
    if (stock < 0) {
      throw new DomainException("Stock cannot be negative.");
    }
  }
}
