/**
 * AdjustStockUseCase — applies a signed delta to an Item's stock.
 *
 * Used by the "+1 / −1" quick-adjust buttons on the items listing.
 * Positive deltas increment, negative decrement. The domain entity
 * rejects any adjustment that would push stock below zero.
 *
 * Layer: application (imports from domain and application only)
 */

import { ItemId } from "@/domain/value-objects/ItemId";
import { DomainException } from "@/domain/exceptions/DomainException";
import type { IItemRepository } from "@/domain/repositories/IItemRepository";

import type { ItemDto } from "../dtos/ItemDto";
import { ItemMapper } from "../mappers/ItemMapper";
import {
  NotFoundException,
  ConflictException,
} from "../exceptions/ApplicationException";

export interface AdjustStockInput {
  id: string;
  delta: number;
}

export class AdjustStockUseCase {
  constructor(private readonly itemRepository: IItemRepository) {}

  async execute(input: AdjustStockInput): Promise<ItemDto> {
    try {
      const id = ItemId.create(input.id);
      const item = await this.itemRepository.findById(id);

      if (!item) {
        throw new NotFoundException("Item", input.id);
      }

      item.adjustStock(input.delta);
      await this.itemRepository.update(item);

      return ItemMapper.toDto(item);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof DomainException) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
