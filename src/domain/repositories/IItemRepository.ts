/**
 * IItemRepository — repository interface for the Item aggregate.
 *
 * Describes WHAT persistence operations are needed without specifying
 * HOW they are implemented. Concrete implementations live in
 * src/infrastructure/repositories/.
 *
 * Layer: domain — no external imports.
 */

import type { Item } from "../entities/Item";
import type { ItemId } from "../value-objects/ItemId";
import type { ItemStatus } from "../value-objects/ItemStatus";

export interface IItemRepository {
  /** Persist a new item. Throws if an item with the same ID already exists. */
  save(item: Item): Promise<void>;

  /** Overwrite an existing item's persisted state. */
  update(item: Item): Promise<void>;

  /** Retrieve an item by its identity. Returns null if not found. */
  findById(id: ItemId): Promise<Item | null>;

  /** Retrieve all items, optionally filtered by status. */
  findAll(filter?: { status?: ItemStatus }): Promise<Item[]>;

  /** Remove an item permanently. */
  delete(id: ItemId): Promise<void>;
}
