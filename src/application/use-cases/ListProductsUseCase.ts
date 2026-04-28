/**
 * ListProductsUseCase — retrieves all products, newest first.
 *
 * Ordering is delegated to the repository so the use case stays a thin
 * orchestrator; this keeps sorting testable at the infrastructure layer
 * and cheap to optimise with a real database index later.
 *
 * Layer: application (imports from domain and application only)
 */

import type { IProductRepository } from "@/domain/repositories/IProductRepository";

import type { ProductDto } from "../dtos/ProductDto";
import { ProductMapper } from "../mappers/ProductMapper";

export interface ListProductsOutput {
  products: ProductDto[];
  total: number;
}

export class ListProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(): Promise<ListProductsOutput> {
    const products = await this.productRepository.findAll();
    return {
      products: products.map(ProductMapper.toDto),
      total: products.length,
    };
  }
}
