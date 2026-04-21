/**
 * Tests for InMemoryItemRepository.
 */

import { InMemoryItemRepository } from "../repositories/InMemoryItemRepository";
import { Item } from "@/domain/entities/Item";
import { ItemId } from "@/domain/value-objects/ItemId";
import { ItemStatus } from "@/domain/value-objects/ItemStatus";

function makeItem(idValue = "test-1", name = "Test Item"): Item {
  return Item.create({ id: ItemId.create(idValue), name });
}

describe("InMemoryItemRepository", () => {
  let repo: InMemoryItemRepository;

  beforeEach(() => {
    repo = new InMemoryItemRepository();
  });

  it("saves and retrieves an item by ID", async () => {
    const item = makeItem();
    await repo.save(item);

    const found = await repo.findById(ItemId.create("test-1"));
    expect(found).not.toBeNull();
    expect(found?.name).toBe("Test Item");
  });

  it("returns null when item is not found", async () => {
    const found = await repo.findById(ItemId.create("nonexistent"));
    expect(found).toBeNull();
  });

  it("throws when saving a duplicate ID", async () => {
    const item = makeItem();
    await repo.save(item);
    await expect(repo.save(item)).rejects.toThrow();
  });

  it("updates an existing item", async () => {
    const item = makeItem();
    await repo.save(item);

    item.rename("Updated Name");
    await repo.update(item);

    const found = await repo.findById(item.id);
    expect(found?.name).toBe("Updated Name");
  });

  it("findAll returns all items without filter", async () => {
    await repo.save(makeItem("a", "A"));
    await repo.save(makeItem("b", "B"));
    const all = await repo.findAll();
    expect(all).toHaveLength(2);
  });

  it("findAll filters by status", async () => {
    const pending = makeItem("p", "Pending");
    const active = makeItem("a", "Active");
    active.activate();

    await repo.save(pending);
    await repo.save(active);

    const actives = await repo.findAll({ status: ItemStatus.Active });
    expect(actives).toHaveLength(1);
    expect(actives[0].name).toBe("Active");
  });

  it("deletes an item", async () => {
    const item = makeItem();
    await repo.save(item);
    await repo.delete(item.id);

    const found = await repo.findById(item.id);
    expect(found).toBeNull();
  });
});
