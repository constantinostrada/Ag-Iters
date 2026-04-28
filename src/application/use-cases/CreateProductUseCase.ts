/**
 * CreateProductUseCase — creates a new Product and persists it.
 *
 * Pattern:
 *  - Receives a plain DTO as input (no domain types leak in).
 *  - Delegates ID generation to an injected port.
 *  - Delegates persistence to an injected repository interface.
 *  - Enforces SKU uniqueness by consulting the repository BEFORE saving
 *    and raises a ConflictException (→ HTTP 409) if the SKU is taken.
 *  - Returns a ProductDto (no domain entity leaks out).
 *
 * Layer: application (imports from domain and application only)
 */

import { Product } from "@/domain/entities/Product";
import { ProductId } from "@/domain/value-objects/ProductId";
import { Sku } from "@/domain/value-objects/Sku";
import { DomainException } from "@/domain/exceptions/DomainException";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";

import type { IIdGenerator } from "../ports/IIdGenerator";
import type { ProductDto } from "../dtos/ProductDto";
import { ProductMapper } from "../mappers/ProductMapper";
import {
  ApplicationException,
  ConflictException,
} from "../exceptions/ApplicationException";

// ─── Input DTO ───────────────────────────────────────────────────────────────

export interface CreateProductInput {
  name: string;
  sku: string;
  price: number;
  stock: number;
}

// ─── Use Case ────────────────────────────────────────────────────────────────

export class CreateProductUseCase {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: CreateProductInput): Promise<ProductDto> {
    try {
      // Build value objects first so format errors surface as 400 (via
      // DomainException → ApplicationException catch block below).
      const sku = Sku.create(input.sku);

      // Enforce SKU uniqueness BEFORE allocating an ID so a duplicate
      // attempt doesn't waste identifiers.
      const existing = await this.productRepository.findBySku(sku);
      if (existing !== null) {
        throw new ConflictException(
          `A product with SKU "${sku.value}" already exists.`,
        );
      }

      const id = ProductId.create(this.idGenerator.generate());
      const product = Product.create({
        id,
        name: input.name,
        sku,
        price: input.price,
        stock: input.stock,
      });

      await this.productRepository.save(product);

      return ProductMapper.toDto(product);
    } catch (error) {
      // Re-surface application-level errors unchanged (e.g. 409 Conflict).
      if (error instanceof ApplicationException) {
        throw error;
      }
      if (error instanceof DomainException) {
        // Translate domain violations to an application-level error so
        // the interfaces layer never imports domain exceptions directly.
        throw new ApplicationException(error.message, "VALIDATION_ERROR");
      }
      throw error;
    }
  }
}
