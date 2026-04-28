/**
 * ProductMapper — converts between the Product domain entity and ProductDto.
 *
 * Layer: application (imports only from domain and application)
 */

import type { Product } from "@/domain/entities/Product";
import type { ProductDto } from "../dtos/ProductDto";

export class ProductMapper {
  static toDto(product: Product): ProductDto {
    return {
      id: product.id.value,
      name: product.name,
      stock: product.stock,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }
}
