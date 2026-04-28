import type { JSX } from "react";

import styles from "./page.module.css";

export default function Loading(): JSX.Element {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Productos</h1>
        <p className={styles.subtitle}>Cargando…</p>
      </header>
    </main>
  );
}
