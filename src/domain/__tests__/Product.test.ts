/**
 * Unit tests for the Product entity.
 * Layer: domain — exercises entity invariants.
 */

import { Product } from "../entities/Product";
import { ProductId } from "../value-objects/ProductId";
import { DomainException } from "../exceptions/DomainException";

const makeId = (value = "prd-test-1"): ProductId => ProductId.create(value);

const validProps = () => ({
  id: makeId(),
  name: "Yerba Mate 1kg",
  sku: "YRB-1K",
  price: 3500,
  quantity: 10,
});

describe("Product entity", () => {
  describe("Product.create()", () => {
    it("creates a product with the given attributes", () => {
      const product = Product.create(validProps());
      expect(product.name).toBe("Yerba Mate 1kg");
      expect(product.sku).toBe("YRB-1K");
      expect(product.price).toBe(3500);
      expect(product.quantity).toBe(10);
    });

    it("trims whitespace from name and sku", () => {
      const product = Product.create({
        ...validProps(),
        name: "  Mate  ",
        sku: "  SKU-1  ",
      });
      expect(product.name).toBe("Mate");
      expect(product.sku).toBe("SKU-1");
    });

    it("accepts a zero price and zero quantity (out of stock but listed)", () => {
      const product = Product.create({ ...validProps(), price: 0, quantity: 0 });
      expect(product.price).toBe(0);
      expect(product.quantity).toBe(0);
    });

    it("throws DomainException for a blank name", () => {
      expect(() => Product.create({ ...validProps(), name: "   " })).toThrow(
        DomainException,
      );
    });

    it("throws DomainException for a blank sku", () => {
      expect(() => Product.create({ ...validProps(), sku: "" })).toThrow(
        DomainException,
      );
    });

    it("throws DomainException for a negative price", () => {
      expect(() => Product.create({ ...validProps(), price: -1 })).toThrow(
        DomainException,
      );
    });

    it("throws DomainException for a non-finite price", () => {
      expect(() => Product.create({ ...validProps(), price: Number.NaN })).toThrow(
        DomainException,
      );
    });

    it("throws DomainException for a negative quantity", () => {
      expect(() => Product.create({ ...validProps(), quantity: -1 })).toThrow(
        DomainException,
      );
    });

    it("throws DomainException for a non-integer quantity", () => {
      expect(() => Product.create({ ...validProps(), quantity: 1.5 })).toThrow(
        DomainException,
      );
    });
  });
});
