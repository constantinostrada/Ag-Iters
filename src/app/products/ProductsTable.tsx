"use client";

import type { JSX } from "react";
import { useMemo, useState } from "react";

import type { ProductDto } from "../api/products/route";
import styles from "./page.module.css";

interface ProductsTableProps {
  products: ReadonlyArray<ProductDto>;
}

function formatPrice(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function ProductsTable({ products }: ProductsTableProps): JSX.Element {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q),
    );
  }, [products, query]);

  return (
    <section className={styles.section}>
      <label className={styles.searchLabel} htmlFor="product-search">
        <span className={styles.srOnly}>Buscar productos</span>
        <input
          id="product-search"
          type="search"
          className={styles.searchInput}
          placeholder="Buscar por nombre o SKU…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />
      </label>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className={styles.thName}>
                Nombre
              </th>
              <th scope="col" className={styles.thSku}>
                SKU
              </th>
              <th scope="col" className={styles.thNumeric}>
                Precio
              </th>
              <th scope="col" className={styles.thNumeric}>
                Stock
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className={styles.emptyRow}>
                  No se encontraron productos{query ? ` para “${query}”` : ""}.
                </td>
              </tr>
            ) : (
              filtered.map((product) => {
                const outOfStock = product.stock === 0;
                return (
                  <tr
                    key={product.id}
                    className={outOfStock ? styles.rowOutOfStock : undefined}
                  >
                    <td>{product.name}</td>
                    <td className={styles.sku}>{product.sku}</td>
                    <td className={styles.numeric}>
                      {formatPrice(product.price, product.currency)}
                    </td>
                    <td className={styles.numeric}>
                      {product.stock}
                      {outOfStock && (
                        <span className={styles.badge} aria-label="Sin stock">
                          Sin stock
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
