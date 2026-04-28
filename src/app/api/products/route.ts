/**
 * /api/products — collection endpoint.
 *
 * GET /api/products?search=<term>  → list in-stock products, optionally
 *                                    filtered by a substring of name or SKU.
 *
 * This file lives under src/app/ (Next.js App Router convention) but
 * delegates ALL logic to the interfaces layer helpers + application use
 * cases. No business logic is written here.
 *
 * Layer: interfaces (route handlers are entry points)
 */

import { NextRequest } from "next/server";

import { makeListProductsUseCase } from "@/infrastructure/container";
import {
  okResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

// ─── GET /api/products ────────────────────────────────────────────────────────

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? undefined;

    const useCase = makeListProductsUseCase();
    const result = await useCase.execute({ search });

    return okResponse(result);
  } catch (error) {
    return handleError(error);
  }
}
