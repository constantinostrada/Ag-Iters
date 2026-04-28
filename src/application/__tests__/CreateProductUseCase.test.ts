/**
 * Integration-style tests for CreateProductUseCase.
 * Uses the in-memory repository so no mocking framework is needed.
 */

import { CreateProductUseCase } from "../use-cases/CreateProductUseCase";
import { ListProductsUseCase } from "../use-cases/ListProductsUseCase";
import { InMemoryProductRepository } from "@/infrastructure/repositories/InMemoryProductRepository";
import { ConflictException } from "../exceptions/ApplicationException";

class StubIdGenerator {
  private counter = 0;
  generate(): string {
    return `stub-id-${++this.counter}`;
  }
}

function makeUseCase() {
  const repo = new InMemoryProductRepository();
  const idGen = new StubIdGenerator();
  const createUseCase = new CreateProductUseCase(repo, idGen);
  const listUseCase = new ListProductsUseCase(repo);
  return { createUseCase, listUseCase, repo };
}

describe("CreateProductUseCase", () => {
  it("returns a ProductDto with the provided fields on success", async () => {
    const { createUseCase } = makeUseCase();
    const dto = await createUseCase.execute({
      sku: "rem-alg-001",
      name: "Remera de algodón",
      price: 19.99,
      stock: 25,
    });

    expect(dto.id).toBe("stub-id-1");
    expect(dto.name).toBe("Remera de algodón");
    // SKU is normalised to upper-case for case-insensitive uniqueness.
    expect(dto.sku).toBe("REM-ALG-001");
    expect(dto.price).toBeCloseTo(19.99, 2);
    expect(dto.priceCents).toBe(1999);
    expect(dto.stock).toBe(25);
    expect(dto.createdAt).toBeTruthy();
  });

  it("throws ConflictException when the SKU already exists", async () => {
    const { createUseCase } = makeUseCase();
    await createUseCase.execute({
      sku: "DUP-1",
      name: "First",
      price: 1,
      stock: 0,
    });

    await expect(
      createUseCase.execute({
        sku: "dup-1", // different casing – still a duplicate
        name: "Second",
        price: 2,
        stock: 0,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it("throws ConflictException for a blank name", async () => {
    const { createUseCase } = makeUseCase();
    await expect(
      createUseCase.execute({ sku: "X-1", name: "   ", price: 1, stock: 0 }),
    ).rejects.toThrow(ConflictException);
  });

  it("throws ConflictException for a negative price", async () => {
    const { createUseCase } = makeUseCase();
    await expect(
      createUseCase.execute({ sku: "X-2", name: "Bad", price: -1, stock: 0 }),
    ).rejects.toThrow(ConflictException);
  });

  it("throws ConflictException for a non-integer stock", async () => {
    const { createUseCase } = makeUseCase();
    await expect(
      createUseCase.execute({ sku: "X-3", name: "Bad", price: 1, stock: 1.5 }),
    ).rejects.toThrow(ConflictException);
  });

  it("throws ConflictException for an invalid SKU format", async () => {
    const { createUseCase } = makeUseCase();
    await expect(
      createUseCase.execute({
        sku: "has spaces!",
        name: "Bad",
        price: 1,
        stock: 0,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it("lists newly-created products newest-first", async () => {
    const { createUseCase, listUseCase } = makeUseCase();

    await createUseCase.execute({ sku: "A-1", name: "Alpha", price: 1, stock: 1 });
    // Force a measurable gap between createdAt values.
    await new Promise((r) => setTimeout(r, 5));
    await createUseCase.execute({ sku: "B-2", name: "Bravo", price: 2, stock: 2 });
    await new Promise((r) => setTimeout(r, 5));
    const newest = await createUseCase.execute({
      sku: "C-3",
      name: "Charlie",
      price: 3,
      stock: 3,
    });

    const { products, total } = await listUseCase.execute();
    expect(total).toBe(3);
    expect(products[0]!.id).toBe(newest.id);
    expect(products.map((p) => p.sku)).toEqual(["C-3", "B-2", "A-1"]);
  });
});
