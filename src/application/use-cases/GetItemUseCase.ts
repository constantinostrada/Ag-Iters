/**
 * GetItemUseCase — retrieves a single Item by its ID.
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

export interface GetItemInput {
  id: string;
}

export class GetItemUseCase {
  constructor(private readonly itemRepository: IItemRepository) {}

  async execute(input: GetItemInput): Promise<ItemDto> {
    try {
      const id = ItemId.create(input.id);
      const item = await this.itemRepository.findById(id);

      if (!item) {
        throw new NotFoundException("Item", input.id);
      }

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
