/**
 * ItemMapper — converts between the Item domain entity and ItemDto.
 *
 * Mappers isolate the translation concern so that neither the entity nor
 * the DTO knows about each other's representation details.
 *
 * Layer: application (imports only from domain and application)
 */

import type { Item } from "@/domain/entities/Item";
import type { ItemDto } from "../dtos/ItemDto";

export class ItemMapper {
  static toDto(item: Item): ItemDto {
    return {
      id: item.id.value,
      name: item.name,
      description: item.description,
      status: item.status,
      stock: item.stock,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    };
  }
}
