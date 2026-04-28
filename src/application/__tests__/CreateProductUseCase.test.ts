/**
 * Integration-style tests for CreateProductUseCase.
 * Uses the in-memory repository so no mocking framework is needed.
 */

import { CreateProductUseCase } from "../use-cases/CreateProductUseCase";
import { InMemoryProductRepository } from "@/infrastructure/repositories/InMemoryProductRepository";
import {
  ApplicationException,
  ConflictException,
} from "../exceptions/ApplicationException";

class StubIdGenerator {
  private counter = 0;
  generate(): string {
    return `stub-id-${++this.counter}`;
  }
}

function makeUseCase() {
  const repo = new InMemoryProductRepository();
  const idGen = new StubIdGenerator();
  const useCase = new CreateProductUseCase(repo, idGen);
  return { useCase, repo };
}

describe("CreateProductUseCase", () => {
  it("returns a ProductDto on success", async () => {
    const { useCase } = makeUseCase();
    const dto = await useCase.execute({
      name: "Widget",
      sku: "abc-123",
      price: 9.99,
      stock: 5,
    });

    expect(dto.id).toBe("stub-id-1");
    expect(dto.name).toBe("Widget");
    expect(dto.sku).toBe("ABC-123"); // normalised to uppercase
    expect(dto.price).toBe(9.99);
    expect(dto.stock).toBe(5);
    expect(dto.createdAt).toBeTruthy();
    expect(dto.updatedAt).toBeTruthy();
  });

  it("persists the product in the repository", async () => {
    const { useCase, repo } = makeUseCase();
    await useCase.execute({ name: "W", sku: "A1", price: 1, stock: 1 });

    const { Sku } = await import("@/domain/value-objects/Sku");
    const found = await repo.findBySku(Sku.create("A1"));
    expect(found).not.toBeNull();
    expect(found?.name).toBe("W");
  });

  it("throws ConflictException (→ 409) when SKU already exists", async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ name: "First", sku: "DUP-1", price: 1, stock: 1 });

    await expect(
      useCase.execute({ name: "Second", sku: "DUP-1", price: 2, stock: 2 }),
    ).rejects.toThrow(ConflictException);
  });

  it("treats SKU duplicates case-insensitively", async () => {
    const { useCase } = makeUseCase();
    await useCase.execute({ name: "First", sku: "case-1", price: 1, stock: 1 });

    await expect(
      useCase.execute({ name: "Second", sku: "CASE-1", price: 2, stock: 2 }),
    ).rejects.toThrow(ConflictException);
  });

  it("throws ApplicationException (→ 400) when price is negative", async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ name: "W", sku: "X1", price: -1, stock: 0 }),
    ).rejects.toThrow(ApplicationException);
  });

  it("throws ApplicationException (→ 400) when stock is negative", async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ name: "W", sku: "X2", price: 0, stock: -5 }),
    ).rejects.toThrow(ApplicationException);
  });

  it("throws ApplicationException (→ 400) when name is blank", async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ name: "   ", sku: "X3", price: 1, stock: 1 }),
    ).rejects.toThrow(ApplicationException);
  });

  it("allows price and stock of exactly 0", async () => {
    const { useCase } = makeUseCase();
    const dto = await useCase.execute({
      name: "Free sample",
      sku: "FREE-1",
      price: 0,
      stock: 0,
    });
    expect(dto.price).toBe(0);
    expect(dto.stock).toBe(0);
  });
});
