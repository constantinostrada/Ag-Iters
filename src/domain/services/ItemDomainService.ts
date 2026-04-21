/**
 * ItemDomainService — domain service for cross-entity Item logic.
 *
 * Use a domain service for business rules that don't naturally belong
 * to a single entity. This service decides whether an Item can be
 * activated based on the current state of the broader domain model
 * (e.g., a global active-item cap enforced as a business policy).
 *
 * Layer: domain — no external imports.
 */

import { DomainException } from "../exceptions/DomainException";
import type { Item } from "../entities/Item";
import { ItemStatus } from "../value-objects/ItemStatus";

/** Maximum number of active items permitted at one time (business rule). */
const MAX_ACTIVE_ITEMS = 50;

export class ItemDomainService {
  /**
   * Validates that activating `item` does not violate the global active-cap
   * policy. The caller is responsible for supplying the current active count.
   */
  assertCanActivate(item: Item, currentActiveCount: number): void {
    if (item.status === ItemStatus.Active) {
      throw new DomainException("Item is already active.");
    }
    if (currentActiveCount >= MAX_ACTIVE_ITEMS) {
      throw new DomainException(
        `Cannot activate item: the active-item limit of ${MAX_ACTIVE_ITEMS} has been reached.`,
      );
    }
  }
}
