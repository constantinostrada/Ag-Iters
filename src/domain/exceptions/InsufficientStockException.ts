/**
 * InsufficientStockException — raised when an outbound stock movement
 * (SALIDA) would drive a product's stock below zero.
 *
 * Subclass of DomainException so existing catch-blocks continue to work,
 * but carries a dedicated type so the application layer can map it to a
 * specific HTTP 400 response with a clear, predictable error code.
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "./DomainException";

export class InsufficientStockException extends DomainException {
  public readonly productId: string;
  public readonly currentStock: number;
  public readonly requested: number;

  constructor(productId: string, currentStock: number, requested: number) {
    super(
      `Insufficient stock for product "${productId}": current stock is ${currentStock}, requested ${requested}.`,
    );
    this.name = "InsufficientStockException";
    this.productId = productId;
    this.currentStock = currentStock;
    this.requested = requested;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
