/**
 * InMemoryItemRepository — in-memory implementation of IItemRepository.
 *
 * Useful for development, tests, and as a reference for real DB
 * implementations. Stores Items in a plain Map.
 *
 * Rules followed:
 *  - Implements the domain-defined IItemRepository interface.
 *  - Maps raw storage to domain entities on read (reconstitute pattern).
 *  - No business logic lives here — only I/O.
 *
 * Layer: infrastructure (may import from domain and application)
 */

import { Item } from "@/domain/entities/Item";
import { ItemId } from "@/domain/value-objects/ItemId";
import type { ItemStatus } from "@/domain/value-objects/ItemStatus";
import type { IItemRepository } from "@/domain/repositories/IItemRepository";

export class InMemoryItemRepository implements IItemRepository {
  private readonly store = new Map<string, Item>();

  async save(item: Item): Promise<void> {
    if (this.store.has(item.id.value)) {
      throw new Error(`Item with id "${item.id.value}" already exists.`);
    }
    this.store.set(item.id.value, item);
  }

  async update(item: Item): Promise<void> {
    if (!this.store.has(item.id.value)) {
      throw new Error(`Item with id "${item.id.value}" does not exist.`);
    }
    this.store.set(item.id.value, item);
  }

  async findById(id: ItemId): Promise<Item | null> {
    return this.store.get(id.value) ?? null;
  }

  async findAll(filter?: { status?: ItemStatus }): Promise<Item[]> {
    const all = Array.from(this.store.values());
    if (filter?.status) {
      return all.filter((item) => item.status === filter.status);
    }
    return all;
  }

  async delete(id: ItemId): Promise<void> {
    this.store.delete(id.value);
  }

  /** Utility for tests — wipes all records. */
  clear(): void {
    this.store.clear();
  }
}
