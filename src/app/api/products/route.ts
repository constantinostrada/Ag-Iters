/**
 * /api/products — products collection endpoint.
 *
 * GET /api/products → list all products
 *
 * NOTE: A proper Product domain (entity, repository, use cases) has not
 * been introduced yet. This route serves a stable seed of sample products
 * so the UI can be built against a real HTTP contract. When the domain
 * lands, swap the body of GET for a `makeListProductsUseCase()` call —
 * no other file should need to change.
 *
 * Layer: interfaces (route handler — entry point)
 */

import { NextResponse } from "next/server";

export interface ProductDto {
  id: string;
  name: string;
  sku: string;
  price: number; // stored in minor units would be ideal; kept as decimal for brevity
  currency: string; // ISO-4217
  stock: number;
}

const SEED_PRODUCTS: ReadonlyArray<ProductDto> = [
  { id: "p-001", name: "Aeropress Coffee Maker", sku: "AER-001", price: 39.9, currency: "USD", stock: 24 },
  { id: "p-002", name: "Ceramic Burr Grinder", sku: "GRN-220", price: 129.0, currency: "USD", stock: 7 },
  { id: "p-003", name: "Gooseneck Kettle 1L", sku: "KET-010", price: 64.5, currency: "USD", stock: 0 },
  { id: "p-004", name: "Paper Filters (100 pack)", sku: "FIL-100", price: 8.75, currency: "USD", stock: 312 },
  { id: "p-005", name: "Digital Coffee Scale", sku: "SCL-305", price: 49.0, currency: "USD", stock: 15 },
  { id: "p-006", name: "Porcelain Dripper V60", sku: "DRP-060", price: 22.0, currency: "USD", stock: 0 },
  { id: "p-007", name: "Single-Origin Ethiopia 250g", sku: "BNS-ETH", price: 18.5, currency: "USD", stock: 48 },
  { id: "p-008", name: "Single-Origin Colombia 250g", sku: "BNS-COL", price: 17.0, currency: "USD", stock: 3 },
  { id: "p-009", name: "Double-Walled Glass Cup", sku: "CUP-DWG", price: 14.0, currency: "USD", stock: 86 },
  { id: "p-010", name: "Milk Frother (handheld)", sku: "FRT-110", price: 11.25, currency: "USD", stock: 0 },
  { id: "p-011", name: "Espresso Tamper 58mm", sku: "TMP-058", price: 28.0, currency: "USD", stock: 19 },
  { id: "p-012", name: "Knock Box Stainless", sku: "KNB-001", price: 32.5, currency: "USD", stock: 11 },
];

export async function GET(): Promise<Response> {
  return NextResponse.json(
    { success: true, data: { items: SEED_PRODUCTS, total: SEED_PRODUCTS.length } },
    { status: 200 },
  );
}
