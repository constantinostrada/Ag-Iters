/**
 * Item — core domain entity for Ag-Iter.
 *
 * An Item represents a trackable unit of work that can be iterated upon.
 * It owns its invariants: name cannot be blank, status follows a valid
 * lifecycle, and the entity knows when it was last updated.
 *
 * Layer: domain — no external imports.
 */

import { ItemId } from "../value-objects/ItemId";
import { ItemStatus } from "../value-objects/ItemStatus";
import { DomainException } from "../exceptions/DomainException";

export interface ItemProps {
  id: ItemId;
  name: string;
  description: string;
  status: ItemStatus;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Item {
  private readonly _id: ItemId;
  private _name: string;
  private _description: string;
  private _status: ItemStatus;
  private _stock: number;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: ItemProps) {
    this._id = props.id;
    this._name = props.name;
    this._description = props.description;
    this._status = props.status;
    this._stock = props.stock;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ─── Factory ────────────────────────────────────────────────────────────────

  static create(props: {
    id: ItemId;
    name: string;
    description?: string;
    status?: ItemStatus;
    stock?: number;
  }): Item {
    Item.guardName(props.name);
    const initialStock = props.stock ?? 0;
    Item.guardStock(initialStock);

    const now = new Date();
    return new Item({
      id: props.id,
      name: props.name.trim(),
      description: props.description?.trim() ?? "",
      status: props.status ?? ItemStatus.Pending,
      stock: initialStock,
      createdAt: now,
      updatedAt: now,
    });
  }

  /** Reconstitute an Item from persistence (does NOT re-run creation guards). */
  static reconstitute(props: ItemProps): Item {
    return new Item(props);
  }

  // ─── Commands ───────────────────────────────────────────────────────────────

  rename(newName: string): void {
    Item.guardName(newName);
    this._name = newName.trim();
    this._updatedAt = new Date();
  }

  updateDescription(newDescription: string): void {
    this._description = newDescription.trim();
    this._updatedAt = new Date();
  }

  activate(): void {
    if (this._status === ItemStatus.Archived) {
      throw new DomainException("Cannot activate an archived item.");
    }
    this._status = ItemStatus.Active;
    this._updatedAt = new Date();
  }

  complete(): void {
    if (this._status !== ItemStatus.Active) {
      throw new DomainException("Only active items can be completed.");
    }
    this._status = ItemStatus.Completed;
    this._updatedAt = new Date();
  }

  archive(): void {
    this._status = ItemStatus.Archived;
    this._updatedAt = new Date();
  }

  /**
   * Adjusts stock by a signed delta. Positive values add, negative subtract.
   * Throws DomainException if the resulting stock would fall below zero.
   */
  adjustStock(delta: number): void {
    if (!Number.isInteger(delta)) {
      throw new DomainException("Stock delta must be an integer.");
    }
    const next = this._stock + delta;
    if (next < 0) {
      throw new DomainException(
        `Cannot reduce stock below zero (current: ${this._stock}, delta: ${delta}).`,
      );
    }
    this._stock = next;
    this._updatedAt = new Date();
  }

  // ─── Getters ─────────────────────────────────────────────────────────────

  get id(): ItemId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get status(): ItemStatus {
    return this._status;
  }

  get stock(): number {
    return this._stock;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // ─── Guards ──────────────────────────────────────────────────────────────

  private static guardName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new DomainException("Item name cannot be blank.");
    }
    if (name.trim().length > 200) {
      throw new DomainException("Item name cannot exceed 200 characters.");
    }
  }

  private static guardStock(stock: number): void {
    if (!Number.isInteger(stock)) {
      throw new DomainException("Stock must be an integer.");
    }
    if (stock < 0) {
      throw new DomainException("Stock cannot be negative.");
    }
  }
}
