/**
 * Product — core domain entity representing a sellable stock unit.
 *
 * A Product owns its invariants:
 *  - name and sku cannot be blank
 *  - price must be a non-negative finite number
 *  - quantity must be a non-negative integer
 *
 * The entity exposes no behaviour beyond construction and readers for
 * now; commands (restock, reprice, …) can be added as use cases require.
 *
 * Layer: domain — no external imports.
 */

import { ProductId } from "../value-objects/ProductId";
import { DomainException } from "../exceptions/DomainException";

export interface ProductProps {
  id: ProductId;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

export class Product {
  private readonly _id: ProductId;
  private _name: string;
  private _sku: string;
  private _price: number;
  private _quantity: number;

  private constructor(props: ProductProps) {
    this._id = props.id;
    this._name = props.name;
    this._sku = props.sku;
    this._price = props.price;
    this._quantity = props.quantity;
  }

  // ─── Factory ────────────────────────────────────────────────────────────────

  static create(props: {
    id: ProductId;
    name: string;
    sku: string;
    price: number;
    quantity: number;
  }): Product {
    Product.guardName(props.name);
    Product.guardSku(props.sku);
    Product.guardPrice(props.price);
    Product.guardQuantity(props.quantity);

    return new Product({
      id: props.id,
      name: props.name.trim(),
      sku: props.sku.trim(),
      price: props.price,
      quantity: props.quantity,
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

  get sku(): string {
    return this._sku;
  }

  get price(): number {
    return this._price;
  }

  get quantity(): number {
    return this._quantity;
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

  private static guardSku(sku: string): void {
    if (!sku || sku.trim().length === 0) {
      throw new DomainException("Product SKU cannot be blank.");
    }
    if (sku.trim().length > 64) {
      throw new DomainException("Product SKU cannot exceed 64 characters.");
    }
  }

  private static guardPrice(price: number): void {
    if (typeof price !== "number" || !Number.isFinite(price)) {
      throw new DomainException("Product price must be a finite number.");
    }
    if (price < 0) {
      throw new DomainException("Product price cannot be negative.");
    }
  }

  private static guardQuantity(quantity: number): void {
    if (!Number.isInteger(quantity)) {
      throw new DomainException("Product quantity must be an integer.");
    }
    if (quantity < 0) {
      throw new DomainException("Product quantity cannot be negative.");
    }
  }
}
