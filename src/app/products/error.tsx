"use client";

import type { JSX } from "react";
import { useEffect } from "react";

import styles from "./page.module.css";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductsError({ error, reset }: ErrorPageProps): JSX.Element {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Productos</h1>
        <p className={styles.subtitle}>
          No pudimos cargar el listado. {error.message}
        </p>
      </header>
      <button
        type="button"
        className={styles.searchInput}
        style={{ cursor: "pointer", maxWidth: 180 }}
        onClick={() => reset()}
      >
        Reintentar
      </button>
    </main>
  );
}
