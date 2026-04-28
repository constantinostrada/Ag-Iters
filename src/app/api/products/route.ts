/**
 * /api/products — collection endpoint.
 *
 * POST /api/products → create a new product
 *
 * Delegates ALL logic to the application layer. No business logic lives here.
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

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      initialStock?: unknown;
    };

    if (typeof body.name !== "string" || body.name.trim() === "") {
      return errorResponse("'name' is required and must be a non-empty string.", 400);
    }
    if (
      body.initialStock !== undefined &&
      (typeof body.initialStock !== "number" || Number.isNaN(body.initialStock))
    ) {
      return errorResponse("'initialStock' must be a number when provided.", 400);
    }

    const useCase = makeCreateProductUseCase();
    const product = await useCase.execute({
      name: body.name,
      initialStock: body.initialStock as number | undefined,
    });

    return okResponse(product, 201);
  } catch (error) {
    return handleError(error);
  }
}
