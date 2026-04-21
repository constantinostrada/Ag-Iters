/**
 * /api/items/[id] — single-resource endpoint.
 *
 * GET    /api/items/:id  → fetch one item
 * PATCH  /api/items/:id  → update name / description
 * DELETE /api/items/:id  → delete an item
 *
 * Layer: interfaces (route handlers are entry points)
 */

import { NextRequest } from "next/server";

import {
  makeGetItemUseCase,
  makeUpdateItemUseCase,
  makeDeleteItemUseCase,
} from "@/infrastructure/container";
import {
  okResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

type RouteContext = { params: { id: string } };

// ─── GET /api/items/:id ───────────────────────────────────────────────────────

export async function GET(_request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const useCase = makeGetItemUseCase();
    const item = await useCase.execute({ id: params.id });
    return okResponse(item);
  } catch (error) {
    return handleError(error);
  }
}

// ─── PATCH /api/items/:id ─────────────────────────────────────────────────────

export async function PATCH(request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const body = (await request.json()) as { name?: string; description?: string };

    const useCase = makeUpdateItemUseCase();
    const item = await useCase.execute({
      id: params.id,
      name: body.name,
      description: body.description,
    });

    return okResponse(item);
  } catch (error) {
    return handleError(error);
  }
}

// ─── DELETE /api/items/:id ────────────────────────────────────────────────────

export async function DELETE(_request: NextRequest, { params }: RouteContext): Promise<Response> {
  try {
    const useCase = makeDeleteItemUseCase();
    await useCase.execute({ id: params.id });
    return okResponse({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
