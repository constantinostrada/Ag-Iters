/**
 * /api/items/[id]/stock — stock-adjustment endpoint.
 *
 * PATCH /api/items/:id/stock  { delta: number }  → apply signed delta
 *
 * Used by the quick-adjust ("+1" / "−1") buttons in the listing UI so
 * the client can nudge stock without a full PATCH / page reload.
 *
 * Layer: interfaces (route handlers are entry points)
 */

import { NextRequest } from "next/server";

import { makeAdjustStockUseCase } from "@/infrastructure/container";
import {
  okResponse,
  errorResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

type RouteContext = { params: { id: string } };

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
): Promise<Response> {
  try {
    const body = (await request.json()) as { delta?: unknown };

    if (typeof body.delta !== "number" || !Number.isInteger(body.delta)) {
      return errorResponse("'delta' is required and must be an integer.", 400);
    }

    const useCase = makeAdjustStockUseCase();
    const item = await useCase.execute({ id: params.id, delta: body.delta });

    return okResponse(item);
  } catch (error) {
    return handleError(error);
  }
}
