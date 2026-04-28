/**
 * StockMovement — domain entity representing a single stock change event.
 *
 * Each movement is an immutable audit record: once created it preserves
 * exactly which product was affected, by how much, in which direction,
 * and at what instant. Replaying the full movement history for a product
 * must yield its current stock.
 *
 * Layer: domain — no external imports (only other domain modules).
 */

import { ProductId } from "../value-objects/ProductId";
import { StockMovementId } from "../value-objects/StockMovementId";
import { MovementType } from "../value-objects/MovementType";
import { DomainException } from "../exceptions/DomainException";

export interface StockMovementProps {
  id: StockMovementId;
  productId: ProductId;
  type: MovementType;
  quantity: number;
  occurredAt: Date;
}

export class StockMovement {
  private readonly _id: StockMovementId;
  private readonly _productId: ProductId;
  private readonly _type: MovementType;
  private readonly _quantity: number;
  private readonly _occurredAt: Date;

  private constructor(props: StockMovementProps) {
    this._id = props.id;
    this._productId = props.productId;
    this._type = props.type;
    this._quantity = props.quantity;
    this._occurredAt = props.occurredAt;
  }

  // ─── Factory ────────────────────────────────────────────────────────────────

  static create(props: {
    id: StockMovementId;
    productId: ProductId;
    type: MovementType;
    quantity: number;
  }): StockMovement {
    StockMovement.guardQuantity(props.quantity);

    return new StockMovement({
      id: props.id,
      productId: props.productId,
      type: props.type,
      quantity: props.quantity,
      occurredAt: new Date(),
    });
  }

  /** Reconstitute from persistence (does NOT re-run creation guards). */
  static reconstitute(props: StockMovementProps): StockMovement {
    return new StockMovement(props);
  }

  // ─── Getters ────────────────────────────────────────────────────────────────

  get id(): StockMovementId {
    return this._id;
  }

  get productId(): ProductId {
    return this._productId;
  }

  get type(): MovementType {
    return this._type;
  }

  get quantity(): number {
    return this._quantity;
  }

  get occurredAt(): Date {
    return this._occurredAt;
  }

  // ─── Guards ─────────────────────────────────────────────────────────────────

  private static guardQuantity(quantity: number): void {
    if (!Number.isInteger(quantity)) {
      throw new DomainException("Stock movement quantity must be an integer.");
    }
    if (quantity <= 0) {
      throw new DomainException("Stock movement quantity must be greater than zero.");
    }
  }
}
