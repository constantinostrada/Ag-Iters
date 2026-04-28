/**
 * ListProductsUseCase — retrieves the list of Products, optionally
 * filtered by a free-text search over name or SKU.
 *
 * Pattern:
 *  - Receives a plain DTO as input (no domain types leak in).
 *  - Normalises the search term before delegating to the repository.
 *  - Returns ProductDto[] (no domain entity leaks out).
 *
 * Layer: application (imports from domain and application only)
 */

import type { IProductRepository } from "@/domain/repositories/IProductRepository";

import type { ProductDto } from "../dtos/ProductDto";
import { ProductMapper } from "../mappers/ProductMapper";

export interface ListProductsInput {
  /** Free-text search; matches name or SKU (case-insensitive). */
  search?: string;
}

export interface ListProductsOutput {
  products: ProductDto[];
  total: number;
}

export class ListProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(input: ListProductsInput): Promise<ListProductsOutput> {
    const search = input.search?.trim();
    const products = await this.productRepository.findAll(
      search ? { search } : undefined,
    );

    return {
      products: products.map(ProductMapper.toDto),
      total: products.length,
    };
  }
}
