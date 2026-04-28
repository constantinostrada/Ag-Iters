/**
 * ProductMapper — converts between the Product domain entity and ProductDto.
 *
 * Mappers isolate the translation concern so that neither the entity nor
 * the DTO knows about each other's representation details.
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
      sku: product.sku.value,
      price: product.price,
      stock: product.stock,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }
}
