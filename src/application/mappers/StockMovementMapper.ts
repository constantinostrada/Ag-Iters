/**
 * StockMovementMapper — converts between the StockMovement domain entity
 * and StockMovementDto.
 *
 * Layer: application (imports only from domain and application)
 */

import type { StockMovement } from "@/domain/entities/StockMovement";
import type { StockMovementDto } from "../dtos/StockMovementDto";

export class StockMovementMapper {
  static toDto(movement: StockMovement): StockMovementDto {
    return {
      id: movement.id.value,
      productId: movement.productId.value,
      type: movement.type,
      quantity: movement.quantity,
      occurredAt: movement.occurredAt.toISOString(),
    };
  }
}
