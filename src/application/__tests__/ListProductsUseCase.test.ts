/**
 * Tests for ListProductsUseCase.
 */

import { ListProductsUseCase } from "../use-cases/ListProductsUseCase";
import { InMemoryProductRepository } from "@/infrastructure/repositories/InMemoryProductRepository";
import { Product } from "@/domain/entities/Product";
import { ProductId } from "@/domain/value-objects/ProductId";
import type { IProductRepository } from "@/domain/repositories/IProductRepository";

function buildRepo(): IProductRepository {
  const repo = new InMemoryProductRepository([]);
  // Seed with a tight, predictable set so assertions don't depend on
  // the default demo data.
  const rows = [
    { id: "p-1", name: "Yerba Mate Tradicional", sku: "YRB-TRD", price: 3500, quantity: 10 },
    { id: "p-2", name: "Bombilla de Alpaca", sku: "BMB-ALP", price: 4800, quantity: 5 },
    { id: "p-3", name: "Mate Camionero", sku: "MAT-CAM", price: 6200, quantity: 2 },
  ];
  for (const row of rows) {
    void repo.save(
      Product.create({
        id: ProductId.create(row.id),
        name: row.name,
        sku: row.sku,
        price: row.price,
        quantity: row.quantity,
      }),
    );
  }
  return repo;
}

describe("ListProductsUseCase", () => {
  it("returns all products when no search is given", async () => {
    const useCase = new ListProductsUseCase(buildRepo());
    const result = await useCase.execute({});
    expect(result.total).toBe(3);
    expect(result.products).toHaveLength(3);
    expect(result.products[0]).toEqual(
      expect.objectContaining({
        id: "p-1",
        name: "Yerba Mate Tradicional",
        sku: "YRB-TRD",
        price: 3500,
        quantity: 10,
      }),
    );
  });

  it("filters by a case-insensitive substring of the name", async () => {
    const useCase = new ListProductsUseCase(buildRepo());
    const result = await useCase.execute({ search: "mate" });
    // "Yerba Mate Tradicional" and "Mate Camionero" match.
    expect(result.total).toBe(2);
    const ids = result.products.map((p) => p.id).sort();
    expect(ids).toEqual(["p-1", "p-3"]);
  });

  it("filters by a substring of the sku", async () => {
    const useCase = new ListProductsUseCase(buildRepo());
    const result = await useCase.execute({ search: "bmb" });
    expect(result.total).toBe(1);
    expect(result.products[0].id).toBe("p-2");
  });

  it("treats a blank search string as no filter", async () => {
    const useCase = new ListProductsUseCase(buildRepo());
    const result = await useCase.execute({ search: "   " });
    expect(result.total).toBe(3);
  });

  it("returns an empty list when nothing matches", async () => {
    const useCase = new ListProductsUseCase(buildRepo());
    const result = await useCase.execute({ search: "nonexistent" });
    expect(result.total).toBe(0);
    expect(result.products).toEqual([]);
  });
});
