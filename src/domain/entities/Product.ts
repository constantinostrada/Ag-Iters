/**
 * Product — core domain entity representing a sellable item with stock.
 *
 * A Product owns its invariants: name cannot be blank, price and stock
 * must be non-negative finite numbers, and the SKU is a value object
 * that self-validates. Uniqueness of the SKU is a repository-level
 * concern (aggregates don't see each other), enforced by the use case.
 *
 * Layer: domain — no external imports outside the domain layer.
 */

import { ProductId } from "../value-objects/ProductId";
import { Sku } from "../value-objects/Sku";
import { DomainException } from "../exceptions/DomainException";

export interface ProductProps {
  id: ProductId;
  name: string;
  sku: Sku;
  price: number;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Product {
  private readonly _id: ProductId;
  private _name: string;
  private readonly _sku: Sku;
  private _price: number;
  private _stock: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: ProductProps) {
    this._id = props.id;
    this._name = props.name;
    this._sku = props.sku;
    this._price = props.price;
    this._stock = props.stock;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ────────────────────────────────────────────────────────────────

  static create(props: {
    id: ProductId;
    name: string;
    sku: Sku;
    price: number;
    stock: number;
  }): Product {
    Product.guardName(props.name);
    Product.guardPrice(props.price);
    Product.guardStock(props.stock);

    const now = new Date();
    return new Product({
      id: props.id,
      name: props.name.trim(),
      sku: props.sku,
      price: props.price,
      stock: props.stock,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Reconstitute a Product from persistence (does NOT re-run creation guards). */
  static reconstitute(props: ProductProps): Product {
    return new Product(props);
  }

  // ─── Getters ─────────────────────────────────────────────────────────────

  get id(): ProductId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get sku(): Sku {
    return this._sku;
  }

  get price(): number {
    return this._price;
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

  // ─── Guards ──────────────────────────────────────────────────────────────

  private static guardName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException("Product name cannot be blank.");
    }
    if (name.trim().length > 200) {
      throw new DomainException("Product name cannot exceed 200 characters.");
    }
  }

  private static guardPrice(price: number): void {
    if (typeof price !== "number" || !Number.isFinite(price)) {
      throw new DomainException("Product price must be a finite number.");
    }
    if (price < 0) {
      throw new DomainException("Product price must be greater than or equal to 0.");
    }
  }

  private static guardStock(stock: number): void {
    if (typeof stock !== "number" || !Number.isFinite(stock)) {
      throw new DomainException("Product stock must be a finite number.");
    }
    if (!Number.isInteger(stock)) {
      throw new DomainException("Product stock must be an integer.");
    }
    if (stock < 0) {
      throw new DomainException("Product stock must be greater than or equal to 0.");
    }
  }
}
