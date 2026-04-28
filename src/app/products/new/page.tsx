/**
 * /products/new — page for registering a new product.
 *
 * Server Component wrapper that renders the NewProductForm (client)
 * inside the shared products layout styling.
 *
 * Layer: interfaces
 */

import type { JSX } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import styles from "../products.module.css";
import { NewProductForm } from "./NewProductForm";

export const metadata: Metadata = {
  title: "Nuevo producto · Ag-Iter",
  description: "Alta de un producto nuevo en el inventario.",
};

export default function NewProductPage(): JSX.Element {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Nuevo <span className={styles.accent}>producto</span>
          </h1>
          <p className={styles.subtitle}>
            Completá los datos para darlo de alta
          </p>
        </div>
        <Link href="/products" className={styles.secondaryLink}>
          ← Volver al listado
        </Link>
      </header>

      <NewProductForm />
    </main>
  );
}
