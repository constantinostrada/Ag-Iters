/**
 * StockMovementDto — output contract for StockMovement use cases.
 *
 * Layer: application
 */

export interface StockMovementDto {
  id: string;
  productId: string;
  type: string; // "ENTRADA" | "SALIDA"
  quantity: number;
  occurredAt: string; // ISO-8601
}
