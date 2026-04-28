/**
 * /api/products — collection endpoint.
 *
 * GET  /api/products  → list all products (newest first)
 * POST /api/products  → create a new product
 *
 * Delegates all logic to use cases via the DI container. Lightweight
 * shape-checking happens here so malformed payloads fail fast with a
 * clear 400 before reaching the application layer.
 *
 * Layer: interfaces (route handlers are entry points)
 */

import { NextRequest } from "next/server";

import {
  makeCreateProductUseCase,
  makeListProductsUseCase,
} from "@/infrastructure/container";
import {
  okResponse,
  errorResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

// ─── GET /api/products ────────────────────────────────────────────────────────

export async function GET(): Promise<Response> {
  try {
    const useCase = makeListProductsUseCase();
    const result = await useCase.execute();
    return okResponse(result);
  } catch (error) {
    return handleError(error);
  }
}

// ─── POST /api/products ───────────────────────────────────────────────────────

interface CreateProductBody {
  sku?: unknown;
  name?: unknown;
  price?: unknown;
  stock?: unknown;
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as CreateProductBody;

    if (typeof body.sku !== "string") {
      return errorResponse("'sku' is required and must be a string.", 400);
    }
    if (typeof body.name !== "string") {
      return errorResponse("'name' is required and must be a string.", 400);
    }
    if (typeof body.price !== "number" || !Number.isFinite(body.price)) {
      return errorResponse("'price' is required and must be a finite number.", 400);
    }
    if (typeof body.stock !== "number" || !Number.isFinite(body.stock)) {
      return errorResponse("'stock' is required and must be a finite number.", 400);
    }

    const useCase = makeCreateProductUseCase();
    const product = await useCase.execute({
      sku: body.sku,
      name: body.name,
      price: body.price,
      stock: body.stock,
    });

    return okResponse(product, 201);
  } catch (error) {
    return handleError(error);
  }
}
