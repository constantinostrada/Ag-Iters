/**
 * apiResponse — thin helpers to build consistent JSON responses.
 *
 * Layer: interfaces — framework types (NextResponse) are allowed here.
 */

import { NextResponse } from "next/server";

import {
  ApplicationException,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@/application/exceptions/ApplicationException";

export function okResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json({ success: false, error: message }, { status });
}

/**
 * Maps known ApplicationException subclasses to HTTP status codes.
 * Falls back to 500 for unknown errors.
 */
export function handleError(error: unknown): NextResponse {
  if (error instanceof NotFoundException) {
    return errorResponse(error.message, 404);
  }
  if (error instanceof ConflictException) {
    return errorResponse(error.message, 409);
  }
  if (error instanceof BadRequestException) {
    return errorResponse(error.message, 400);
  }
  if (error instanceof ApplicationException) {
    return errorResponse(error.message, 400);
  }
  if (error instanceof Error) {
    // Unexpected — do not leak internals in production.
    const message =
      process.env.NODE_ENV === "development" ? error.message : "Internal Server Error";
    return errorResponse(message, 500);
  }
  return errorResponse("Internal Server Error", 500);
}
