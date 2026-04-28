/**
 * ProductDto — output contract for Product-related use cases.
 *
 * DTOs cross layer boundaries; they must never contain domain objects
 * — only plain primitives.
 *
 * Layer: application
 */

export interface ProductDto {
  id: string;
  name: string;
  stock: number;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}
