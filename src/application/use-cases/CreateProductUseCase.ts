/**
 * CreateProductUseCase — registers a new Product.
 *
 * Responsibilities:
 *  - Validate input at the domain boundary via the Product/Sku value
 *    object factories.
 *  - Enforce the SKU uniqueness invariant across the collection before
 *    persisting. A duplicate surfaces as a ConflictException which the
 *    interfaces layer maps to HTTP 409.
 *  - Return a ProductDto; domain types never leak out.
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
import { ConflictException } from "../exceptions/ApplicationException";

// ─── Input DTO ───────────────────────────────────────────────────────────────

export interface CreateProductInput {
  sku: string;
  name: string;
  /** Price in major units (e.g. 19.99). */
  price: number;
  /** Initial on-hand stock. Must be a non-negative integer. */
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
      const sku = Sku.create(input.sku);

      // Uniqueness check — a friendly conflict is far more useful than a
      // generic 500 from the persistence layer.
      const existing = await this.productRepository.findBySku(sku);
      if (existing) {
        throw new ConflictException(
          `A product with SKU "${sku.value}" already exists.`,
        );
      }

      const product = Product.create({
        id: ProductId.create(this.idGenerator.generate()),
        sku,
        name: input.name,
        price: input.price,
        stock: input.stock,
      });

      await this.productRepository.save(product);

      return ProductMapper.toDto(product);
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      if (error instanceof DomainException) {
        // Re-throw domain violations as application-level conflicts so
        // the interfaces layer never needs to import domain exceptions.
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
