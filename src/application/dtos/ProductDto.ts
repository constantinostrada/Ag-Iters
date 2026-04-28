/**
 * ProductDto — data transfer object used as the output contract for
 * all Product-related use cases.
 *
 * DTOs cross layer boundaries; they must never contain domain objects
 * (no Entity instances, no Value Objects) — only plain primitives.
 *
 * Layer: application
 */

export interface ProductDto {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}
