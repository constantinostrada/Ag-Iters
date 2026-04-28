/**
 * container.ts — manual dependency injection composition root.
 *
 * Wires concrete infrastructure implementations to application use cases.
 * This is the ONLY place where infrastructure types are instantiated and
 * handed to application-layer classes.
 *
 * In a production app you would swap InMemoryItemRepository for a real
 * DB adapter here without touching any other file.
 *
 * Layer: infrastructure (the composition root lives here because it must
 * know about concrete implementations, which are infra concerns)
 */

import { InMemoryItemRepository } from "./repositories/InMemoryItemRepository";
import { InMemoryProductRepository } from "./repositories/InMemoryProductRepository";
import { InMemoryStockMovementRepository } from "./repositories/InMemoryStockMovementRepository";
import { UuidGenerator } from "./id/UuidGenerator";

import { CreateItemUseCase } from "@/application/use-cases/CreateItemUseCase";
import { GetItemUseCase } from "@/application/use-cases/GetItemUseCase";
import { ListItemsUseCase } from "@/application/use-cases/ListItemsUseCase";
import { UpdateItemUseCase } from "@/application/use-cases/UpdateItemUseCase";
import { DeleteItemUseCase } from "@/application/use-cases/DeleteItemUseCase";
import { CreateProductUseCase } from "@/application/use-cases/CreateProductUseCase";
import { RegisterStockMovementUseCase } from "@/application/use-cases/RegisterStockMovementUseCase";

// ─── Singletons ──────────────────────────────────────────────────────────────
// Repositories are module-level singletons so state is shared across
// requests in the same process (suitable for in-memory dev usage).

const itemRepository = new InMemoryItemRepository();
const productRepository = new InMemoryProductRepository();
const stockMovementRepository = new InMemoryStockMovementRepository();
const idGenerator = new UuidGenerator();

// ─── Use-case factories ───────────────────────────────────────────────────────

export function makeCreateItemUseCase(): CreateItemUseCase {
  return new CreateItemUseCase(itemRepository, idGenerator);
}

export function makeGetItemUseCase(): GetItemUseCase {
  return new GetItemUseCase(itemRepository);
}

export function makeListItemsUseCase(): ListItemsUseCase {
  return new ListItemsUseCase(itemRepository);
}

export function makeUpdateItemUseCase(): UpdateItemUseCase {
  return new UpdateItemUseCase(itemRepository);
}

export function makeDeleteItemUseCase(): DeleteItemUseCase {
  return new DeleteItemUseCase(itemRepository);
}

export function makeCreateProductUseCase(): CreateProductUseCase {
  return new CreateProductUseCase(productRepository, idGenerator);
}

export function makeRegisterStockMovementUseCase(): RegisterStockMovementUseCase {
  return new RegisterStockMovementUseCase(
    productRepository,
    stockMovementRepository,
    idGenerator,
  );
}
