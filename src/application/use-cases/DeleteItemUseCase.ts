/**
 * DeleteItemUseCase — permanently removes an Item.
 *
 * Layer: application (imports from domain and application only)
 */

import { ItemId } from "@/domain/value-objects/ItemId";
import { DomainException } from "@/domain/exceptions/DomainException";
import type { IItemRepository } from "@/domain/repositories/IItemRepository";

import { NotFoundException, ConflictException } from "../exceptions/ApplicationException";

export interface DeleteItemInput {
  id: string;
}

export class DeleteItemUseCase {
  constructor(private readonly itemRepository: IItemRepository) {}

  async execute(input: DeleteItemInput): Promise<void> {
    try {
      const id = ItemId.create(input.id);
      const item = await this.itemRepository.findById(id);

      if (!item) {
        throw new NotFoundException("Item", input.id);
      }

      await this.itemRepository.delete(id);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof DomainException) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
