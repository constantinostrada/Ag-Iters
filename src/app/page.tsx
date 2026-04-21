import type { JSX } from "react";

import styles from "./page.module.css";

export default function HomePage(): JSX.Element {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          Ag<span className={styles.accent}>-Iter</span>
        </h1>
        <p className={styles.subtitle}>
          Next.js · TypeScript · Clean Architecture
        </p>
      </header>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>API Endpoints</h2>
        <ul className={styles.endpointList}>
          <li>
            <code>GET&nbsp;&nbsp; /api/items</code>
            <span>— list all items (optional ?status= filter)</span>
          </li>
          <li>
            <code>POST&nbsp; /api/items</code>
            <span>— create a new item</span>
          </li>
          <li>
            <code>GET&nbsp;&nbsp; /api/items/:id</code>
            <span>— fetch a single item</span>
          </li>
          <li>
            <code>PATCH /api/items/:id</code>
            <span>— update name / description</span>
          </li>
          <li>
            <code>DELETE /api/items/:id</code>
            <span>— remove an item</span>
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Architecture Layers</h2>
        <ol className={styles.layerList}>
          <li>
            <strong>domain/</strong>
            <span>Entities, Value Objects, Domain Services, Repository interfaces — zero external dependencies</span>
          </li>
          <li>
            <strong>application/</strong>
            <span>Use Cases, DTOs, Mappers, Port interfaces — orchestrates domain objects</span>
          </li>
          <li>
            <strong>infrastructure/</strong>
            <span>Repository implementations, ID generators, DB / API clients</span>
          </li>
          <li>
            <strong>interfaces/</strong>
            <span>HTTP controllers, route helpers — thin adapters over use cases</span>
          </li>
        </ol>
      </section>

      <footer className={styles.footer}>
        <p>
          Read the{" "}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            README
          </a>{" "}
          for setup instructions and contribution guidelines.
        </p>
      </footer>
    </main>
  );
}
