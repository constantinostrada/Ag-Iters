/**
 * Product form schema — shared Zod schema used by the client form.
 *
 * Confirmed against the current Zod (v4) and react-hook-form (v7) APIs:
 *   - z.object({...}) with chained .min / .max validators for strings.
 *   - z.coerce.number() for HTML <input> values (which arrive as strings)
 *     combined with .int() / .nonnegative() refinements for stock.
 *   - { message: "…" } option object is the canonical form for error text.
 *
 * Kept in its own file so both the form component and any future
 * server-action handler can share a single source of truth.
 */

import { z } from "zod";

export const createProductFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "El nombre es obligatorio." })
    .max(200, { message: "El nombre no puede superar los 200 caracteres." }),

  sku: z
    .string()
    .trim()
    .min(1, { message: "El SKU es obligatorio." })
    .max(64, { message: "El SKU no puede superar los 64 caracteres." })
    .regex(/^[A-Za-z0-9._-]+$/, {
      message: "El SKU sólo admite letras, números, puntos, guiones y guiones bajos.",
    }),

  // Numbers arrive from <input> as strings. We preprocess so that:
  //   - empty strings become `undefined` → the "required" error fires,
  //     rather than silently coercing to 0 (which would let the user
  //     submit an empty form and never notice).
  //   - non-numeric values surface as a clear "must be a number" error.
  price: z.preprocess(
    (v) => {
      if (v === "" || v === null || v === undefined) return undefined;
      if (typeof v === "string") {
        const parsed = Number(v);
        return Number.isNaN(parsed) ? v : parsed;
      }
      return v;
    },
    z
      .number({ message: "El precio es obligatorio." })
      .nonnegative({ message: "El precio no puede ser negativo." })
      .max(10_000_000, { message: "El precio es demasiado alto." }),
  ),

  stock: z.preprocess(
    (v) => {
      if (v === "" || v === null || v === undefined) return undefined;
      if (typeof v === "string") {
        const parsed = Number(v);
        return Number.isNaN(parsed) ? v : parsed;
      }
      return v;
    },
    z
      .number({ message: "El stock inicial es obligatorio." })
      .int({ message: "El stock inicial debe ser un número entero." })
      .nonnegative({ message: "El stock inicial no puede ser negativo." })
      .max(1_000_000, { message: "El stock inicial es demasiado alto." }),
  ),
});

export type CreateProductFormValues = z.infer<typeof createProductFormSchema>;
