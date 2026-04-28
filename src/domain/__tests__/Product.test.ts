/**
 * Unit tests for the Product entity.
 * Layer: domain — exercises stock invariants.
 */

import { Product } from "../entities/Product";
import { ProductId } from "../value-objects/ProductId";
import { DomainException } from "../exceptions/DomainException";
import { InsufficientStockException } from "../exceptions/InsufficientStockException";

const makeId = (value = "prod-1"): ProductId => ProductId.create(value);

describe("Product entity", () => {
  describe("Product.create()", () => {
    it("creates a product with zero stock by default", () => {
      const product = Product.create({ id: makeId(), name: "Widget" });
      expect(product.stock).toBe(0);
      expect(product.name).toBe("Widget");
    });

    it("accepts an explicit initial stock", () => {
      const product = Product.create({ id: makeId(), name: "Widget", initialStock: 10 });
      expect(product.stock).toBe(10);
    });

    it("throws for a blank name", () => {
      expect(() => Product.create({ id: makeId(), name: "   " })).toThrow(DomainException);
    });

    it("throws for a negative initial stock", () => {
      expect(() =>
        Product.create({ id: makeId(), name: "Widget", initialStock: -1 }),
      ).toThrow(DomainException);
    });

    it("throws for a non-integer initial stock", () => {
      expect(() =>
        Product.create({ id: makeId(), name: "Widget", initialStock: 1.5 }),
      ).toThrow(DomainException);
    });
  });

  describe("increaseStock()", () => {
    it("adds to the current stock and bumps updatedAt", async () => {
      const product = Product.create({ id: makeId(), name: "W", initialStock: 5 });
      const before = product.updatedAt;
      await new Promise((r) => setTimeout(r, 5));
      product.increaseStock(3);
      expect(product.stock).toBe(8);
      expect(product.updatedAt.getTime()).toBeGreaterThan(before.getTime());
    });

    it("throws for a zero quantity", () => {
      const product = Product.create({ id: makeId(), name: "W" });
      expect(() => product.increaseStock(0)).toThrow(DomainException);
    });

    it("throws for a negative quantity", () => {
      const product = Product.create({ id: makeId(), name: "W" });
      expect(() => product.increaseStock(-1)).toThrow(DomainException);
    });

    it("throws for a non-integer quantity", () => {
      const product = Product.create({ id: makeId(), name: "W" });
      expect(() => product.increaseStock(1.2)).toThrow(DomainException);
    });
  });

  describe("decreaseStock()", () => {
    it("subtracts from the current stock", () => {
      const product = Product.create({ id: makeId(), name: "W", initialStock: 10 });
      product.decreaseStock(4);
      expect(product.stock).toBe(6);
    });

    it("may drain stock to exactly zero", () => {
      const product = Product.create({ id: makeId(), name: "W", initialStock: 3 });
      product.decreaseStock(3);
      expect(product.stock).toBe(0);
    });

    it("throws InsufficientStockException when quantity exceeds stock", () => {
      const product = Product.create({ id: makeId(), name: "W", initialStock: 2 });
      expect(() => product.decreaseStock(5)).toThrow(InsufficientStockException);
    });

    it("carries productId, currentStock and requested in the exception", () => {
      const product = Product.create({ id: makeId("p-abc"), name: "W", initialStock: 2 });
      try {
        product.decreaseStock(5);
        fail("should have thrown");
      } catch (err) {
        expect(err).toBeInstanceOf(InsufficientStockException);
        const ex = err as InsufficientStockException;
        expect(ex.productId).toBe("p-abc");
        expect(ex.currentStock).toBe(2);
        expect(ex.requested).toBe(5);
      }
    });
  });
});
