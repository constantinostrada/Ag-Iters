/**
 * CreateItemUseCase — creates a new Item and persists it.
 *
 * Pattern:
 *  - Receives a plain DTO as input (no domain types leak in).
 *  - Delegates ID generation to an injected port.
 *  - Delegates persistence to an injected repository interface.
 *  - Returns an ItemDto (no domain entity leaks out).
 *
 * Layer: application (imports from domain and application only)
 */

import { Item } from "@/domain/entities/Item";
import { ItemId } from "@/domain/value-objects/ItemId";
import { DomainException } from "@/domain/exceptions/DomainException";
import type { IItemRepository } from "@/domain/repositories/IItemRepository";

import type { IIdGenerator } from "../ports/IIdGenerator";
import type { ItemDto } from "../dtos/ItemDto";
import { ItemMapper } from "../mappers/ItemMapper";
import { ConflictException } from "../exceptions/ApplicationException";

// ─── Input DTO ───────────────────────────────────────────────────────────────

export interface CreateItemInput {
  name: string;
  description?: string;
}

// ─── Use Case ────────────────────────────────────────────────────────────────

export class CreateItemUseCase {
  constructor(
    private readonly itemRepository: IItemRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: CreateItemInput): Promise<ItemDto> {
    try {
      const id = ItemId.create(this.idGenerator.generate());
      const item = Item.create({
        id,
        name: input.name,
        description: input.description,
      });

      await this.itemRepository.save(item);

      return ItemMapper.toDto(item);
    } catch (error) {
      if (error instanceof DomainException) {
        // Re-throw domain violations as application-level conflict so the
        // interfaces layer never has to import domain exceptions directly.
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }
}
