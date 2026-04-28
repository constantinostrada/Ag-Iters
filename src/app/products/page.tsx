/**
 * /products — product listing page.
 *
 * Rendered as a Server Component that invokes the ListProductsUseCase
 * directly through the DI container. No HTTP hop, no client-side
 * fetching. The list is ordered newest-first by the repository.
 *
 * When the form redirects back with ?new=<id>, the matching row is
 * highlighted with a small "Nuevo" badge so the user can immediately
 * confirm their product was registered.
 *
 * Layer: interfaces (Next.js pages are UI entry points)
 */

import type { JSX } from "react";
import Link from "next/link";

import { makeListProductsUseCase } from "@/infrastructure/container";

import styles from "./products.module.css";

export const dynamic = "force-dynamic";

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
});

interface ProductsPageProps {
  searchParams?: { new?: string };
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps): Promise<JSX.Element> {
  const useCase = makeListProductsUseCase();
  const { products, total } = await useCase.execute();
  const newId = searchParams?.new;

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Prod<span className={styles.accent}>uctos</span>
          </h1>
          <p className={styles.subtitle}>
            {total === 0
              ? "Sin productos todavía"
              : `${total} ${total === 1 ? "producto" : "productos"} registrados`}
          </p>
        </div>
        <Link href="/products/new" className={styles.primaryLink}>
          + Nuevo producto
        </Link>
      </header>

      {products.length === 0 ? (
        <div className={styles.empty}>
          <p>Todavía no cargaste ningún producto.</p>
          <Link href="/products/new" className={styles.primaryLink}>
            Dar de alta el primero
          </Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {products.map((product) => {
            const isNew = product.id === newId;
            return (
              <li
                key={product.id}
                className={`${styles.card} ${isNew ? styles.flash : ""}`}
              >
                <span className={styles.cardName}>
                  {product.name}
                  {isNew && <span className={styles.newBadge}>Nuevo</span>}
                </span>
                <span className={styles.cardPrice}>
                  {currencyFormatter.format(product.price)}
                </span>
                <span className={styles.cardSku}>SKU · {product.sku}</span>
                <span className={styles.cardStock}>
                  Stock: {product.stock}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
