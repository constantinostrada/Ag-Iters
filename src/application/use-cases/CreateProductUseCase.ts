/**
 * CreateProductUseCase — creates a new Product and persists it.
 *
 * Mirrors CreateItemUseCase: receives a plain DTO, delegates ID
 * generation and persistence to injected ports, returns a ProductDto.
 *
 * Layer: application (imports from domain and application only)
 */

import { Product } from "@/domain/entities/Product";
import { ProductId } from "@/domain/value-objects/ProductId";
import { DomainException } from "@/domain/exceptions/DomainException";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";

import type { IIdGenerator } from "../ports/IIdGenerator";
import type { ProductDto } from "../dtos/ProductDto";
import { ProductMapper } from "../mappers/ProductMapper";
import { ConflictException } from "../exceptions/ApplicationException";

export interface CreateProductInput {
  name: string;
  initialStock?: number;
}

export class CreateProductUseCase {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: CreateProductInput): Promise<ProductDto> {
    try {
      const id = ProductId.create(this.idGenerator.generate());
      const product = Product.create({
        id,
        name: input.name,
        initialStock: input.initialStock,
      });

      await this.productRepository.save(product);
      return ProductMapper.toDto(product);
    } catch (error) {
      if (error instanceof DomainException) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
