/**
 * Unit tests for the Product entity and its value objects.
 * Layer: domain — exercises entity invariants.
 */

import { Product } from "../entities/Product";
import { ProductId } from "../value-objects/ProductId";
import { Sku } from "../value-objects/Sku";
import { DomainException } from "../exceptions/DomainException";

const makeId = (value = "prod-1"): ProductId => ProductId.create(value);
const makeSku = (value = "sku-001"): Sku => Sku.create(value);

describe("Sku value object", () => {
  it("trims and uppercases the raw value", () => {
    const sku = Sku.create("  abc-123 ");
    expect(sku.value).toBe("ABC-123");
  });

  it("throws for blank values", () => {
    expect(() => Sku.create("")).toThrow(DomainException);
    expect(() => Sku.create("   ")).toThrow(DomainException);
  });

  it("throws when longer than 64 chars", () => {
    expect(() => Sku.create("a".repeat(65))).toThrow(DomainException);
  });

  it("considers differently-cased SKUs equal", () => {
    expect(Sku.create("abc").equals(Sku.create("ABC"))).toBe(true);
  });
});

describe("Product entity", () => {
  describe("Product.create()", () => {
    it("creates a valid product and trims the name", () => {
      const p = Product.create({
        id: makeId(),
        name: "  Widget  ",
        sku: makeSku(),
        price: 10.5,
        stock: 3,
      });
      expect(p.name).toBe("Widget");
      expect(p.sku.value).toBe("SKU-001");
      expect(p.price).toBe(10.5);
      expect(p.stock).toBe(3);
      expect(p.createdAt).toBeInstanceOf(Date);
    });

    it("allows price and stock of exactly 0", () => {
      const p = Product.create({
        id: makeId(),
        name: "Freebie",
        sku: makeSku(),
        price: 0,
        stock: 0,
      });
      expect(p.price).toBe(0);
      expect(p.stock).toBe(0);
    });

    it("throws for a blank name", () => {
      expect(() =>
        Product.create({
          id: makeId(),
          name: "   ",
          sku: makeSku(),
          price: 1,
          stock: 1,
        }),
      ).toThrow(DomainException);
    });

    it("throws for a negative price", () => {
      expect(() =>
        Product.create({
          id: makeId(),
          name: "Widget",
          sku: makeSku(),
          price: -1,
          stock: 0,
        }),
      ).toThrow(DomainException);
    });

    it("throws for a non-finite price", () => {
      expect(() =>
        Product.create({
          id: makeId(),
          name: "Widget",
          sku: makeSku(),
          price: Number.POSITIVE_INFINITY,
          stock: 0,
        }),
      ).toThrow(DomainException);
    });

    it("throws for a negative stock", () => {
      expect(() =>
        Product.create({
          id: makeId(),
          name: "Widget",
          sku: makeSku(),
          price: 0,
          stock: -1,
        }),
      ).toThrow(DomainException);
    });

    it("throws for a non-integer stock", () => {
      expect(() =>
        Product.create({
          id: makeId(),
          name: "Widget",
          sku: makeSku(),
          price: 0,
          stock: 1.5,
        }),
      ).toThrow(DomainException);
    });
  });
});
