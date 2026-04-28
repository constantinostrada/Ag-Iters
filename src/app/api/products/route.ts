/**
 * /api/products — collection endpoint.
 *
 * POST /api/products → create a new product
 *
 * Body:
 *   {
 *     "name":  string,
 *     "sku":   string,
 *     "price": number,  // must be ≥ 0
 *     "stock": number   // integer, must be ≥ 0
 *   }
 *
 * Responses:
 *   201 Created     → { success: true, data: ProductDto }
 *   400 Bad Request → validation error (missing / malformed fields)
 *   409 Conflict    → SKU already exists
 *
 * This file lives under src/app/ (Next.js App Router convention) but
 * delegates ALL logic to the use-case factory + apiResponse helpers.
 * No business logic is written here.
 *
 * Layer: interfaces (route handlers are entry points)
 */

import { NextRequest } from "next/server";

import { makeCreateProductUseCase } from "@/infrastructure/container";
import {
  okResponse,
  errorResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

// ─── POST /api/products ───────────────────────────────────────────────────────

interface CreateProductBody {
  name?: unknown;
  sku?: unknown;
  price?: unknown;
  stock?: unknown;
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    let body: CreateProductBody;
    try {
      body = (await request.json()) as CreateProductBody;
    } catch {
      return errorResponse("Request body must be valid JSON.", 400);
    }

    // ── Shape validation (400) ────────────────────────────────────────────
    if (typeof body.name !== "string" || body.name.trim().length === 0) {
      return errorResponse("'name' is required and must be a non-empty string.", 400);
    }
    if (typeof body.sku !== "string" || body.sku.trim().length === 0) {
      return errorResponse("'sku' is required and must be a non-empty string.", 400);
    }
    if (typeof body.price !== "number" || !Number.isFinite(body.price)) {
      return errorResponse("'price' is required and must be a finite number.", 400);
    }
    if (body.price < 0) {
      return errorResponse("'price' must be greater than or equal to 0.", 400);
    }
    if (typeof body.stock !== "number" || !Number.isFinite(body.stock)) {
      return errorResponse("'stock' is required and must be a finite number.", 400);
    }
    if (!Number.isInteger(body.stock)) {
      return errorResponse("'stock' must be an integer.", 400);
    }
    if (body.stock < 0) {
      return errorResponse("'stock' must be greater than or equal to 0.", 400);
    }

    // ── Delegate to the use case ──────────────────────────────────────────
    const useCase = makeCreateProductUseCase();
    const product = await useCase.execute({
      name: body.name,
      sku: body.sku,
      price: body.price,
      stock: body.stock,
    });

    return okResponse(product, 201);
  } catch (error) {
    return handleError(error);
  }
}
