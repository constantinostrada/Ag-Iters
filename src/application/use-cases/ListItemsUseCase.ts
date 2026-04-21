/**
 * ListItemsUseCase — retrieves a filtered list of Items.
 *
 * Layer: application (imports from domain and application only)
 */

import type { IItemRepository } from "@/domain/repositories/IItemRepository";
import { isItemStatus } from "@/domain/value-objects/ItemStatus";

import type { ItemDto } from "../dtos/ItemDto";
import { ItemMapper } from "../mappers/ItemMapper";
import { ConflictException } from "../exceptions/ApplicationException";

export interface ListItemsInput {
  status?: string;
}

export interface ListItemsOutput {
  items: ItemDto[];
  total: number;
}

export class ListItemsUseCase {
  constructor(private readonly itemRepository: IItemRepository) {}

  async execute(input: ListItemsInput): Promise<ListItemsOutput> {
    const statusFilter = input.status
      ? isItemStatus(input.status)
        ? input.status
        : (() => {
            throw new ConflictException(`Unknown status filter: "${input.status}".`);
          })()
      : undefined;

    const items = await this.itemRepository.findAll(
      statusFilter ? { status: statusFilter } : undefined,
    );

    return {
      items: items.map(ItemMapper.toDto),
      total: items.length,
    };
  }
}
