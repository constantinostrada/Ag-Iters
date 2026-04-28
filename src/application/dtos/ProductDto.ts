/**
 * ProductDto — output contract for Product-related use cases.
 *
 * DTOs are plain primitives so they can safely cross layer boundaries
 * (network, UI, persistence) without leaking domain types.
 *
 * Layer: application
 */

export interface ProductDto {
  id: string;
  sku: string;
  name: string;
  /** Price in major units (e.g. 19.99). */
  price: number;
  /** Price in cents for clients that prefer integer money. */
  priceCents: number;
  stock: number;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}
