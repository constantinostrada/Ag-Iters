/**
 * Unit tests for the Item entity.
 * Layer: domain — exercises entity invariants.
 */

import { Item } from "../entities/Item";
import { ItemId } from "../value-objects/ItemId";
import { ItemStatus } from "../value-objects/ItemStatus";
import { DomainException } from "../exceptions/DomainException";

const makeId = (value = "test-id-1"): ItemId => ItemId.create(value);

describe("Item entity", () => {
  describe("Item.create()", () => {
    it("creates an item with default PENDING status", () => {
      const item = Item.create({ id: makeId(), name: "My Item" });
      expect(item.status).toBe(ItemStatus.Pending);
      expect(item.name).toBe("My Item");
      expect(item.description).toBe("");
    });

    it("trims whitespace from name and description", () => {
      const item = Item.create({
        id: makeId(),
        name: "  Trimmed  ",
        description: "  desc  ",
      });
      expect(item.name).toBe("Trimmed");
      expect(item.description).toBe("desc");
    });

    it("throws DomainException for a blank name", () => {
      expect(() => Item.create({ id: makeId(), name: "   " })).toThrow(DomainException);
    });

    it("throws DomainException when name exceeds 200 characters", () => {
      expect(() => Item.create({ id: makeId(), name: "a".repeat(201) })).toThrow(
        DomainException,
      );
    });
  });

  describe("status transitions", () => {
    it("can be activated from PENDING", () => {
      const item = Item.create({ id: makeId(), name: "Item" });
      item.activate();
      expect(item.status).toBe(ItemStatus.Active);
    });

    it("can be completed from ACTIVE", () => {
      const item = Item.create({ id: makeId(), name: "Item" });
      item.activate();
      item.complete();
      expect(item.status).toBe(ItemStatus.Completed);
    });

    it("throws when completing a non-active item", () => {
      const item = Item.create({ id: makeId(), name: "Item" });
      expect(() => item.complete()).toThrow(DomainException);
    });

    it("cannot activate an archived item", () => {
      const item = Item.create({ id: makeId(), name: "Item" });
      item.archive();
      expect(() => item.activate()).toThrow(DomainException);
    });

    it("can archive from any status", () => {
      const item = Item.create({ id: makeId(), name: "Item" });
      item.archive();
      expect(item.status).toBe(ItemStatus.Archived);
    });
  });

  describe("rename()", () => {
    it("updates the name and bumps updatedAt", async () => {
      const item = Item.create({ id: makeId(), name: "Old" });
      const before = item.updatedAt;
      await new Promise((r) => setTimeout(r, 5));
      item.rename("New");
      expect(item.name).toBe("New");
      expect(item.updatedAt.getTime()).toBeGreaterThan(before.getTime());
    });

    it("throws DomainException for a blank new name", () => {
      const item = Item.create({ id: makeId(), name: "Valid" });
      expect(() => item.rename("")).toThrow(DomainException);
    });
  });
});
