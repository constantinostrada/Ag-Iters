/**
 * Integration-style tests for CreateItemUseCase.
 * Uses the in-memory repository so no mocking framework is needed.
 */

import { CreateItemUseCase } from "../use-cases/CreateItemUseCase";
import { InMemoryItemRepository } from "@/infrastructure/repositories/InMemoryItemRepository";
import { ConflictException } from "../exceptions/ApplicationException";

class StubIdGenerator {
  private counter = 0;
  generate(): string {
    return `stub-id-${++this.counter}`;
  }
}

function makeUseCase() {
  const repo = new InMemoryItemRepository();
  const idGen = new StubIdGenerator();
  const useCase = new CreateItemUseCase(repo, idGen);
  return { useCase, repo };
}

describe("CreateItemUseCase", () => {
  it("returns an ItemDto with PENDING status on success", async () => {
    const { useCase } = makeUseCase();
    const dto = await useCase.execute({ name: "First Item", description: "desc" });

    expect(dto.id).toBe("stub-id-1");
    expect(dto.name).toBe("First Item");
    expect(dto.description).toBe("desc");
    expect(dto.status).toBe("PENDING");
    expect(dto.createdAt).toBeTruthy();
  });

  it("persists the item in the repository", async () => {
    const { useCase, repo } = makeUseCase();
    await useCase.execute({ name: "Persisted" });

    const { ItemId } = await import("@/domain/value-objects/ItemId");
    const found = await repo.findById(ItemId.create("stub-id-1"));
    expect(found).not.toBeNull();
    expect(found?.name).toBe("Persisted");
  });

  it("throws ConflictException for a blank name", async () => {
    const { useCase } = makeUseCase();
    await expect(useCase.execute({ name: "" })).rejects.toThrow(ConflictException);
  });

  it("generates unique IDs for each item", async () => {
    const { useCase } = makeUseCase();
    const a = await useCase.execute({ name: "A" });
    const b = await useCase.execute({ name: "B" });
    expect(a.id).not.toBe(b.id);
  });
});
