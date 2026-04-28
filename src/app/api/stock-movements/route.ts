/**
 * /api/stock-movements — collection endpoint.
 *
 * POST /api/stock-movements
 *   Body: { productId: string, type: "ENTRADA" | "SALIDA", quantity: number }
 *   Registers a stock entry or exit for a product.
 *
 *   Responses:
 *     201 → { movement, product }   (movement created + product with
 *                                    updated stock)
 *     400 → insufficient stock, invalid type, invalid quantity, or
 *           malformed body
 *     404 → product not found
 *
 * Layer: interfaces (route handlers are entry points — no business logic)
 */

import { NextRequest } from "next/server";

import { makeRegisterStockMovementUseCase } from "@/infrastructure/container";
import {
  okResponse,
  errorResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

// ─── POST /api/stock-movements ────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as {
      productId?: unknown;
      type?: unknown;
      quantity?: unknown;
    };

    // Minimal shape validation at the edge; deeper validation (valid
    // enum value, positive integer, stock availability) lives in the
    // use case / domain.
    if (typeof body.productId !== "string" || body.productId.trim() === "") {
      return errorResponse("'productId' is required and must be a non-empty string.", 400);
    }
    if (typeof body.type !== "string") {
      return errorResponse("'type' is required and must be a string.", 400);
    }
    if (typeof body.quantity !== "number" || Number.isNaN(body.quantity)) {
      return errorResponse("'quantity' is required and must be a number.", 400);
    }

    const useCase = makeRegisterStockMovementUseCase();
    const result = await useCase.execute({
      productId: body.productId,
      type: body.type,
      quantity: body.quantity,
    });

    return okResponse(result, 201);
  } catch (error) {
    return handleError(error);
  }
}
