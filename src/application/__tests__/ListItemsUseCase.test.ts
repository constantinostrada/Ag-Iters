/**
 * Tests for ListItemsUseCase.
 */

import { ListItemsUseCase } from "../use-cases/ListItemsUseCase";
import { CreateItemUseCase } from "../use-cases/CreateItemUseCase";
import { InMemoryItemRepository } from "@/infrastructure/repositories/InMemoryItemRepository";
import { ConflictException } from "../exceptions/ApplicationException";

class StubIdGenerator {
  private counter = 0;
  generate(): string {
    return `id-${++this.counter}`;
  }
}

async function seedRepo(count: number) {
  const repo = new InMemoryItemRepository();
  const idGen = new StubIdGenerator();
  const create = new CreateItemUseCase(repo, idGen);

  for (let i = 1; i <= count; i++) {
    await create.execute({ name: `Item ${i}` });
  }

  return repo;
}

describe("ListItemsUseCase", () => {
  it("returns all items when no filter is given", async () => {
    const repo = await seedRepo(3);
    const useCase = new ListItemsUseCase(repo);
    const result = await useCase.execute({});
    expect(result.total).toBe(3);
    expect(result.items).toHaveLength(3);
  });

  it("filters by status correctly", async () => {
    const repo = await seedRepo(2);
    const useCase = new ListItemsUseCase(repo);

    const all = await useCase.execute({});
    expect(all.total).toBe(2);

    const active = await useCase.execute({ status: "ACTIVE" });
    expect(active.total).toBe(0); // no items activated yet
  });

  it("throws ConflictException for an unknown status", async () => {
    const repo = await seedRepo(1);
    const useCase = new ListItemsUseCase(repo);
    await expect(useCase.execute({ status: "FLYING" })).rejects.toThrow(ConflictException);
  });
});
