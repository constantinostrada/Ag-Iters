/**
 * RegisterStockMovementUseCase — registers a stock entry (ENTRADA) or
 * exit (SALIDA) for a Product.
 *
 * Responsibilities:
 *  - Validate input (productId, type, positive integer quantity).
 *  - Load the Product aggregate.
 *  - Delegate the stock mutation to the Product entity (which owns
 *    the non-negative-stock invariant).
 *  - Create and persist a StockMovement audit record.
 *  - Update the product's persisted state.
 *  - Return both the created movement and the updated product.
 *
 * Error mapping:
 *  - Unknown productId            → NotFoundException  (→ 404)
 *  - Unknown movement type        → BadRequestException (→ 400)
 *  - Invalid quantity             → BadRequestException (→ 400)
 *  - Insufficient stock (SALIDA)  → BadRequestException (→ 400) with a
 *                                   dedicated INSUFFICIENT_STOCK code.
 *
 * Layer: application (imports from domain and application only)
 */

import { ProductId } from "@/domain/value-objects/ProductId";
import { StockMovementId } from "@/domain/value-objects/StockMovementId";
import {
  MovementType,
  isMovementType,
} from "@/domain/value-objects/MovementType";
import { StockMovement } from "@/domain/entities/StockMovement";
import { DomainException } from "@/domain/exceptions/DomainException";
import { InsufficientStockException } from "@/domain/exceptions/InsufficientStockException";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";
import type { IStockMovementRepository } from "@/domain/repositories/IStockMovementRepository";

import type { IIdGenerator } from "../ports/IIdGenerator";
import type { ProductDto } from "../dtos/ProductDto";
import type { StockMovementDto } from "../dtos/StockMovementDto";
import { ProductMapper } from "../mappers/ProductMapper";
import { StockMovementMapper } from "../mappers/StockMovementMapper";
import {
  NotFoundException,
  BadRequestException,
} from "../exceptions/ApplicationException";

// ─── Input / Output DTOs ─────────────────────────────────────────────────────

export interface RegisterStockMovementInput {
  productId: string;
  type: string; // raw string coming from HTTP layer; validated here
  quantity: number;
}

export interface RegisterStockMovementOutput {
  movement: StockMovementDto;
  product: ProductDto;
}

// ─── Use Case ────────────────────────────────────────────────────────────────

export class RegisterStockMovementUseCase {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly stockMovementRepository: IStockMovementRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(
    input: RegisterStockMovementInput,
  ): Promise<RegisterStockMovementOutput> {
    try {
      // 1. Input validation (application-layer concerns).
      if (!isMovementType(input.type)) {
        throw new BadRequestException(
          `Unknown movement type: "${input.type}". Expected "ENTRADA" or "SALIDA".`,
        );
      }
      if (typeof input.quantity !== "number" || Number.isNaN(input.quantity)) {
        throw new BadRequestException("'quantity' must be a number.");
      }

      const productId = ProductId.create(input.productId);

      // 2. Load aggregate.
      const product = await this.productRepository.findById(productId);
      if (!product) {
        throw new NotFoundException("Product", input.productId);
      }

      // 3. Apply the movement to the aggregate (enforces invariants).
      if (input.type === MovementType.Entrada) {
        product.increaseStock(input.quantity);
      } else {
        product.decreaseStock(input.quantity);
      }

      // 4. Build the audit record.
      const movement = StockMovement.create({
        id: StockMovementId.create(this.idGenerator.generate()),
        productId,
        type: input.type,
        quantity: input.quantity,
      });

      // 5. Persist both changes.
      //    (In a real system these two writes would be wrapped in a
      //    transaction / unit-of-work; the in-memory adapters are
      //    effectively synchronous so the ordering here is sufficient.)
      await this.stockMovementRepository.save(movement);
      await this.productRepository.update(product);

      // 6. Return both entities.
      return {
        movement: StockMovementMapper.toDto(movement),
        product: ProductMapper.toDto(product),
      };
    } catch (error) {
      if (error instanceof InsufficientStockException) {
        throw new BadRequestException(error.message, "INSUFFICIENT_STOCK");
      }
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      if (error instanceof DomainException) {
        // Invariant violations (blank id, non-positive quantity, etc.)
        // are bad input — surface as 400 rather than 409.
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}
