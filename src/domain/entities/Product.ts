/**
 * Product — core domain entity representing a stock-tracked product.
 *
 * A Product owns its stock invariant: quantity must always be a
 * non-negative integer. Commands `increaseStock` / `decreaseStock`
 * enforce this rule and are the only way to mutate stock.
 *
 * Layer: domain — no external imports (only other domain modules).
 */

import { ProductId } from "../value-objects/ProductId";
import { DomainException } from "../exceptions/DomainException";
import { InsufficientStockException } from "../exceptions/InsufficientStockException";

export interface ProductProps {
  id: ProductId;
  name: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Product {
  private readonly _id: ProductId;
  private _name: string;
  private _stock: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: ProductProps) {
    this._id = props.id;
    this._name = props.name;
    this._stock = props.stock;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ────────────────────────────────────────────────────────────────

  static create(props: {
    id: ProductId;
    name: string;
    initialStock?: number;
  }): Product {
    Product.guardName(props.name);
    const initialStock = props.initialStock ?? 0;
    Product.guardStock(initialStock);

    const now = new Date();
    return new Product({
      id: props.id,
      name: props.name.trim(),
      stock: initialStock,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Reconstitute a Product from persistence (does NOT re-run creation guards). */
  static reconstitute(props: ProductProps): Product {
    return new Product(props);
  }

  // ─── Commands ───────────────────────────────────────────────────────────────

  /**
   * Apply an inbound (ENTRADA) stock movement.
   * @param quantity strictly positive integer.
   */
  increaseStock(quantity: number): void {
    Product.guardQuantity(quantity);
    this._stock += quantity;
    this._updatedAt = new Date();
  }

  /**
   * Apply an outbound (SALIDA) stock movement.
   * @param quantity strictly positive integer.
   * @throws InsufficientStockException if quantity exceeds current stock.
   */
  decreaseStock(quantity: number): void {
    Product.guardQuantity(quantity);
    if (quantity > this._stock) {
      throw new InsufficientStockException(this._id.value, this._stock, quantity);
    }
    this._stock -= quantity;
    this._updatedAt = new Date();
  }

  // ─── Getters ────────────────────────────────────────────────────────────────

  get id(): ProductId {
    return this._id;
  }

  get name(): string {
    return this._name;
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
    if (!name || name.trim().length === 0) {
      throw new DomainException("Product name cannot be blank.");
    }
    if (name.trim().length > 200) {
      throw new DomainException("Product name cannot exceed 200 characters.");
    }
  }

  private static guardStock(stock: number): void {
    if (!Number.isInteger(stock)) {
      throw new DomainException("Product stock must be an integer.");
    }
    if (stock < 0) {
      throw new DomainException("Product stock cannot be negative.");
    }
  }

  private static guardQuantity(quantity: number): void {
    if (!Number.isInteger(quantity)) {
      throw new DomainException("Stock movement quantity must be an integer.");
    }
    if (quantity <= 0) {
      throw new DomainException("Stock movement quantity must be greater than zero.");
    }
  }
}
