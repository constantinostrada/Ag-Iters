/**
 * ItemDto — data transfer object used as the output contract for
 * all Item-related use cases.
 *
 * DTOs cross layer boundaries; they must never contain domain objects
 * (no Entity instances, no Value Objects) — only plain primitives.
 *
 * Layer: application
 */

export interface ItemDto {
  id: string;
  name: string;
  description: string;
  status: string;
  stock: number;
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}
