/**
 * /api/items — collection endpoint.
 *
 * GET  /api/items?status=ACTIVE  → list items (optional status filter)
 * POST /api/items                → create a new item
 *
 * This file lives under src/app/ (Next.js App Router convention) but
 * delegates ALL logic to the interfaces layer helpers + application use
 * cases. No business logic is written here.
 *
 * Layer: interfaces (route handlers are entry points)
 */

import { NextRequest } from "next/server";

import { makeCreateItemUseCase, makeListItemsUseCase } from "@/infrastructure/container";
import {
  okResponse,
  handleError,
} from "@/interfaces/http/helpers/apiResponse";

// ─── GET /api/items ───────────────────────────────────────────────────────────

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;

    const useCase = makeListItemsUseCase();
    const result = await useCase.execute({ status });

    return okResponse(result);
  } catch (error) {
    return handleError(error);
  }
}

// ─── POST /api/items ──────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as { name?: string; description?: string };

    if (!body.name || typeof body.name !== "string") {
      return handleError(new Error("'name' is required and must be a string."));
    }

    const useCase = makeCreateItemUseCase();
    const item = await useCase.execute({
      name: body.name,
      description: body.description,
    });

    return okResponse(item, 201);
  } catch (error) {
    return handleError(error);
  }
}
