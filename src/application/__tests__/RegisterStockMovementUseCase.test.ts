/**
 * Integration-style tests for RegisterStockMovementUseCase.
 * Uses in-memory repositories so no mocking framework is needed.
 */

import { RegisterStockMovementUseCase } from "../use-cases/RegisterStockMovementUseCase";
import { CreateProductUseCase } from "../use-cases/CreateProductUseCase";
import {
  NotFoundException,
  BadRequestException,
} from "../exceptions/ApplicationException";
import { InMemoryProductRepository } from "@/infrastructure/repositories/InMemoryProductRepository";
import { InMemoryStockMovementRepository } from "@/infrastructure/repositories/InMemoryStockMovementRepository";

class StubIdGenerator {
  private counter = 0;
  generate(): string {
    return `stub-id-${++this.counter}`;
  }
}

function makeFixture() {
  const productRepo = new InMemoryProductRepository();
  const movementRepo = new InMemoryStockMovementRepository();
  const idGen = new StubIdGenerator();

  const createProduct = new CreateProductUseCase(productRepo, idGen);
  const registerMovement = new RegisterStockMovementUseCase(
    productRepo,
    movementRepo,
    idGen,
  );

  return { productRepo, movementRepo, idGen, createProduct, registerMovement };
}

describe("RegisterStockMovementUseCase", () => {
  it("registers an ENTRADA, increases stock and returns both entities", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "Widget", initialStock: 5 });

    const result = await registerMovement.execute({
      productId: product.id,
      type: "ENTRADA",
      quantity: 3,
    });

    expect(result.movement.productId).toBe(product.id);
    expect(result.movement.type).toBe("ENTRADA");
    expect(result.movement.quantity).toBe(3);
    expect(result.movement.occurredAt).toBeTruthy();
    expect(result.product.id).toBe(product.id);
    expect(result.product.stock).toBe(8);
  });

  it("registers a SALIDA and decreases stock", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "Widget", initialStock: 10 });

    const result = await registerMovement.execute({
      productId: product.id,
      type: "SALIDA",
      quantity: 4,
    });

    expect(result.movement.type).toBe("SALIDA");
    expect(result.product.stock).toBe(6);
  });

  it("persists the movement so it can be retrieved by productId", async () => {
    const { createProduct, registerMovement, movementRepo, productRepo } =
      makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 5 });

    await registerMovement.execute({
      productId: product.id,
      type: "ENTRADA",
      quantity: 2,
    });

    const { ProductId } = await import("@/domain/value-objects/ProductId");
    const movements = await movementRepo.findByProductId(ProductId.create(product.id));
    expect(movements).toHaveLength(1);
    expect(movements[0].quantity).toBe(2);

    // Product was persisted with updated stock
    const reloaded = await productRepo.findById(ProductId.create(product.id));
    expect(reloaded?.stock).toBe(7);
  });

  it("throws BadRequestException (insufficient stock) when SALIDA exceeds stock", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 2 });

    await expect(
      registerMovement.execute({
        productId: product.id,
        type: "SALIDA",
        quantity: 5,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it("insufficient-stock error carries INSUFFICIENT_STOCK code and a clear message", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 2 });

    try {
      await registerMovement.execute({
        productId: product.id,
        type: "SALIDA",
        quantity: 5,
      });
      fail("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(BadRequestException);
      const ex = err as BadRequestException;
      expect(ex.code).toBe("INSUFFICIENT_STOCK");
      expect(ex.message).toMatch(/insufficient stock/i);
      expect(ex.message).toContain("2"); // current stock
      expect(ex.message).toContain("5"); // requested
    }
  });

  it("does NOT mutate stock when a SALIDA fails", async () => {
    const { createProduct, registerMovement, productRepo, movementRepo } =
      makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 2 });

    await expect(
      registerMovement.execute({
        productId: product.id,
        type: "SALIDA",
        quantity: 5,
      }),
    ).rejects.toThrow(BadRequestException);

    const { ProductId } = await import("@/domain/value-objects/ProductId");
    const reloaded = await productRepo.findById(ProductId.create(product.id));
    expect(reloaded?.stock).toBe(2);
    expect(await movementRepo.findByProductId(ProductId.create(product.id))).toHaveLength(
      0,
    );
  });

  it("throws NotFoundException for an unknown productId", async () => {
    const { registerMovement } = makeFixture();
    await expect(
      registerMovement.execute({
        productId: "does-not-exist",
        type: "ENTRADA",
        quantity: 1,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it("throws BadRequestException for an unknown movement type", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 5 });

    await expect(
      registerMovement.execute({
        productId: product.id,
        type: "TRANSFER",
        quantity: 1,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it("throws BadRequestException for a zero or negative quantity", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 5 });

    await expect(
      registerMovement.execute({ productId: product.id, type: "ENTRADA", quantity: 0 }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      registerMovement.execute({ productId: product.id, type: "ENTRADA", quantity: -3 }),
    ).rejects.toThrow(BadRequestException);
  });

  it("throws BadRequestException for a non-integer quantity", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 5 });

    await expect(
      registerMovement.execute({ productId: product.id, type: "ENTRADA", quantity: 1.5 }),
    ).rejects.toThrow(BadRequestException);
  });

  it("generates distinct ids for sequential movements", async () => {
    const { createProduct, registerMovement } = makeFixture();
    const product = await createProduct.execute({ name: "W", initialStock: 10 });

    const a = await registerMovement.execute({
      productId: product.id,
      type: "ENTRADA",
      quantity: 1,
    });
    const b = await registerMovement.execute({
      productId: product.id,
      type: "SALIDA",
      quantity: 1,
    });

    expect(a.movement.id).not.toBe(b.movement.id);
  });
});
