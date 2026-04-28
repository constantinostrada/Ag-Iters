import type { JSX } from "react";

import styles from "./page.module.css";
import { ItemsList } from "./_components/ItemsList";

export default function HomePage(): JSX.Element {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          Ag<span className={styles.accent}>-Iter</span>
        </h1>
        <p className={styles.subtitle}>Inventory · Stock Listing</p>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Items</h2>
        <ItemsList />
      </section>
    </main>
  );
}
