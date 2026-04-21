/**
 * Unit tests for the ItemId value object.
 */

import { ItemId } from "../value-objects/ItemId";
import { DomainException } from "../exceptions/DomainException";

describe("ItemId value object", () => {
  it("creates an ItemId from a non-empty string", () => {
    const id = ItemId.create("abc-123");
    expect(id.value).toBe("abc-123");
  });

  it("trims whitespace", () => {
    const id = ItemId.create("  abc  ");
    expect(id.value).toBe("abc");
  });

  it("throws DomainException for an empty string", () => {
    expect(() => ItemId.create("")).toThrow(DomainException);
  });

  it("throws DomainException for a whitespace-only string", () => {
    expect(() => ItemId.create("   ")).toThrow(DomainException);
  });

  it("equality check works correctly", () => {
    const a = ItemId.create("same");
    const b = ItemId.create("same");
    const c = ItemId.create("different");

    expect(a.equals(b)).toBe(true);
    expect(a.equals(c)).toBe(false);
  });

  it("toString() returns the raw value", () => {
    const id = ItemId.create("my-id");
    expect(id.toString()).toBe("my-id");
  });
});
