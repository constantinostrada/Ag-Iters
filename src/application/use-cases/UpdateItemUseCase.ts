/**
 * UpdateItemUseCase — updates the name and/or description of an Item.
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

export interface UpdateItemInput {
  id: string;
  name?: string;
  description?: string;
}

export class UpdateItemUseCase {
  constructor(private readonly itemRepository: IItemRepository) {}

  async execute(input: UpdateItemInput): Promise<ItemDto> {
    try {
      const id = ItemId.create(input.id);
      const item = await this.itemRepository.findById(id);

      if (!item) {
        throw new NotFoundException("Item", input.id);
      }

      if (input.name !== undefined) {
        item.rename(input.name);
      }
      if (input.description !== undefined) {
        item.updateDescription(input.description);
      }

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
