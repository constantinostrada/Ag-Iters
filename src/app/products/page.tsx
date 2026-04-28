import type { JSX } from "react";
import type { Metadata } from "next";

import { ProductsTable } from "./ProductsTable";
import type { ProductDto } from "../api/products/route";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Productos · Ag-Iter",
  description: "Listado de productos con búsqueda por nombre o SKU.",
};

interface ListProductsResponse {
  success: boolean;
  data: { items: ProductDto[]; total: number };
}

async function fetchProducts(): Promise<ProductDto[]> {
  // Resolve base URL so the route handler can be called during SSR.
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  const res = await fetch(`${baseUrl}/api/products`, {
    // Product catalog is reasonably static — revalidate every minute.
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Failed to load products (status ${res.status})`);
  }

  const payload = (await res.json()) as ListProductsResponse;
  return payload.data.items;
}

export default async function ProductsPage(): Promise<JSX.Element> {
  const products = await fetchProducts();

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>Productos</h1>
        <p className={styles.subtitle}>
          {products.length} {products.length === 1 ? "producto" : "productos"} en catálogo
        </p>
      </header>

      <ProductsTable products={products} />
    </main>
  );
}
