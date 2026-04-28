"use client";

/**
 * ItemsList — client component that renders the items listado and exposes
 * quick-adjust ("+1" / "−1") buttons per row.
 *
 * Behaviour (feature: botón rápido para ajustar stock):
 *  - Clicking "+1" / "−1" calls PATCH /api/items/:id/stock with a delta and
 *    updates the row in place — no page reload.
 *  - Rows whose stock is 0 are rendered in red (see .rowZero in CSS).
 *  - The "−1" button is disabled when stock is already 0.
 *  - While a request is in flight the row's buttons are disabled to prevent
 *    double-clicks; the update is optimistic and rolled back on error.
 *
 * Layer: interfaces — UI only. No domain imports.
 */

import { useCallback, useEffect, useState, type JSX } from "react";

import styles from "./ItemsList.module.css";

interface ItemDto {
  id: string;
  name: string;
  description: string;
  status: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface ListPayload {
  items: ItemDto[];
  total: number;
}

export function ItemsList(): JSX.Element {
  const [items, setItems] = useState<ItemDto[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [rowError, setRowError] = useState<Record<string, string>>({});

  // ─── Initial load ───────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/items", { cache: "no-store" });
        const payload = (await res.json()) as ApiEnvelope<ListPayload>;
        if (cancelled) return;
        if (!res.ok || !payload.success || !payload.data) {
          setLoadError(payload.error ?? `Request failed (${res.status})`);
          return;
        }
        setItems(payload.data.items);
      } catch (err) {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load items.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Quick-adjust handler ───────────────────────────────────────────────
  const adjustStock = useCallback(
    async (id: string, delta: number) => {
      // Find current row to avoid sending impossible requests.
      const current = items?.find((it) => it.id === id);
      if (!current) return;
      if (delta < 0 && current.stock <= 0) return; // guard (button is also disabled)
      if (pendingIds.has(id)) return;

      // Optimistic update.
      setPendingIds((prev) => new Set(prev).add(id));
      setRowError((prev) => {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setItems((prev) =>
        prev
          ? prev.map((it) =>
              it.id === id ? { ...it, stock: it.stock + delta } : it,
            )
          : prev,
      );

      try {
        const res = await fetch(`/api/items/${encodeURIComponent(id)}/stock`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ delta }),
        });
        const payload = (await res.json()) as ApiEnvelope<ItemDto>;

        if (!res.ok || !payload.success || !payload.data) {
          // Rollback.
          setItems((prev) =>
            prev
              ? prev.map((it) =>
                  it.id === id ? { ...it, stock: it.stock - delta } : it,
                )
              : prev,
          );
          setRowError((prev) => ({
            ...prev,
            [id]: payload.error ?? `Request failed (${res.status})`,
          }));
          return;
        }

        // Reconcile with authoritative server state.
        const fresh = payload.data;
        setItems((prev) =>
          prev ? prev.map((it) => (it.id === id ? fresh : it)) : prev,
        );
      } catch (err) {
        // Rollback on network error.
        setItems((prev) =>
          prev
            ? prev.map((it) =>
                it.id === id ? { ...it, stock: it.stock - delta } : it,
              )
            : prev,
        );
        setRowError((prev) => ({
          ...prev,
          [id]: err instanceof Error ? err.message : "Network error.",
        }));
      } finally {
        setPendingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    },
    [items, pendingIds],
  );

  // ─── Render ─────────────────────────────────────────────────────────────
  if (loadError) {
    return <p className={styles.error}>Error loading items: {loadError}</p>;
  }

  if (items === null) {
    return <p className={styles.muted}>Loading…</p>;
  }

  if (items.length === 0) {
    return <p className={styles.muted}>No items yet.</p>;
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Status</th>
            <th scope="col" className={styles.stockCol}>
              Stock
            </th>
            <th scope="col" className={styles.actionsCol}>
              Adjust
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isZero = item.stock === 0;
            const isPending = pendingIds.has(item.id);
            const err = rowError[item.id];
            return (
              <tr
                key={item.id}
                className={isZero ? styles.rowZero : undefined}
                data-testid={`item-row-${item.id}`}
              >
                <td>
                  <div className={styles.name}>{item.name}</div>
                  {err && <div className={styles.rowError}>{err}</div>}
                </td>
                <td>
                  <span className={styles.status}>{item.status}</span>
                </td>
                <td className={styles.stockCell} data-testid={`stock-${item.id}`}>
                  {item.stock}
                </td>
                <td className={styles.actionsCell}>
                  <button
                    type="button"
                    className={styles.btn}
                    onClick={() => adjustStock(item.id, -1)}
                    disabled={isZero || isPending}
                    aria-label={`Decrease stock of ${item.name}`}
                    data-testid={`dec-${item.id}`}
                  >
                    −1
                  </button>
                  <button
                    type="button"
                    className={styles.btn}
                    onClick={() => adjustStock(item.id, 1)}
                    disabled={isPending}
                    aria-label={`Increase stock of ${item.name}`}
                    data-testid={`inc-${item.id}`}
                  >
                    +1
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
