/**
 * NewProductForm — client-side form for registering a new product.
 *
 * Libraries confirmed against Context7 (current APIs):
 *   - react-hook-form v7: useForm({ resolver }), formState.isSubmitting,
 *     setError('fieldName', { type, message }) for server-side errors,
 *     and setError('root.serverError', ...) for form-level errors.
 *   - @hookform/resolvers/zod: zodResolver(schema) wires a Zod schema
 *     directly to the form's validation pipeline.
 *   - zod v4: z.coerce.number() converts <input> string values; z.infer
 *     gives us a fully-typed form values interface.
 *
 * UX requirements implemented:
 *   - All fields are validated and show clear inline error messages.
 *   - The submit button is disabled while isSubmitting is true so a
 *     frantic double-click cannot create two products.
 *   - If the API replies 409 (SKU already exists) the error is attached
 *     to the `sku` field so the user knows exactly what to change.
 *   - On success we navigate to /products?new=<id> which highlights the
 *     freshly-created row at the top of the list.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { z } from "zod";

import {
  createProductFormSchema,
  type CreateProductFormValues,
} from "../schema";
import styles from "../products.module.css";

// z.coerce.number() makes the schema's input (pre-parse) differ from its
// output (post-parse): the input allows strings, the output is `number`.
// react-hook-form needs to know both — this is the pattern documented
// by @hookform/resolvers/zod for TypeScript.
type CreateProductFormInput = z.input<typeof createProductFormSchema>;

interface ApiErrorBody {
  success: false;
  error: string;
}

interface ApiSuccessBody<T> {
  success: true;
  data: T;
}

interface CreatedProduct {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
}

type ApiResponseBody =
  | ApiSuccessBody<CreatedProduct>
  | ApiErrorBody;

export function NewProductForm(): JSX.Element {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormInput, unknown, CreateProductFormValues>({
    resolver: zodResolver(createProductFormSchema),
    defaultValues: {
      name: "",
      sku: "",
      // Start empty so the placeholders show — z.coerce.number will turn
      // the user's input into a real number during validation.
      price: "",
      stock: "",
    },
  });

  const onSubmit = async (values: CreateProductFormValues): Promise<void> => {
    clearErrors("root");

    let response: Response;
    try {
      response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
    } catch {
      setError("root.serverError", {
        type: "network",
        message: "No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.",
      });
      return;
    }

    const body = (await response.json().catch(() => null)) as
      | ApiResponseBody
      | null;

    if (!response.ok || !body || body.success !== true) {
      const errorMessage =
        body && body.success === false
          ? body.error
          : "Ocurrió un error inesperado al guardar.";

      // A 409 means the SKU is taken — attach it directly to the SKU field
      // so the message lands exactly where the user can fix it.
      if (response.status === 409 && /sku/i.test(errorMessage)) {
        setError(
          "sku",
          { type: "server", message: "Ya existe un producto con ese SKU." },
          { shouldFocus: true },
        );
        return;
      }

      setError("root.serverError", {
        type: "server",
        message: errorMessage,
      });
      return;
    }

    // Keep the button disabled during the tiny navigation gap so no
    // second submit can squeeze in before the route change completes.
    setIsNavigating(true);
    router.push(`/products?new=${encodeURIComponent(body.data.id)}`);
    router.refresh();
  };

  const isBusy = isSubmitting || isNavigating;
  const rootError = errors.root?.serverError?.message;

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {rootError && (
        <div role="alert" className={styles.formError}>
          {rootError}
        </div>
      )}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="name">
          Nombre
        </label>
        <input
          id="name"
          type="text"
          autoComplete="off"
          placeholder="Remera de algodón"
          disabled={isBusy}
          className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
          aria-invalid={errors.name ? "true" : "false"}
          {...register("name")}
        />
        {errors.name && (
          <span role="alert" className={styles.fieldError}>
            {errors.name.message}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="sku">
          SKU
        </label>
        <input
          id="sku"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="REM-ALG-001"
          disabled={isBusy}
          className={`${styles.input} ${errors.sku ? styles.inputError : ""}`}
          aria-invalid={errors.sku ? "true" : "false"}
          {...register("sku")}
        />
        {errors.sku && (
          <span role="alert" className={styles.fieldError}>
            {errors.sku.message}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="price">
          Precio
        </label>
        <input
          id="price"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="0.00"
          disabled={isBusy}
          className={`${styles.input} ${errors.price ? styles.inputError : ""}`}
          aria-invalid={errors.price ? "true" : "false"}
          {...register("price")}
        />
        {errors.price && (
          <span role="alert" className={styles.fieldError}>
            {errors.price.message}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="stock">
          Stock inicial
        </label>
        <input
          id="stock"
          type="number"
          inputMode="numeric"
          step="1"
          min="0"
          placeholder="0"
          disabled={isBusy}
          className={`${styles.input} ${errors.stock ? styles.inputError : ""}`}
          aria-invalid={errors.stock ? "true" : "false"}
          {...register("stock")}
        />
        {errors.stock && (
          <span role="alert" className={styles.fieldError}>
            {errors.stock.message}
          </span>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.submitButton}
          disabled={isBusy}
          aria-busy={isBusy ? "true" : "false"}
        >
          {isBusy ? "Guardando…" : "Guardar"}
        </button>
        <Link href="/products" className={styles.cancelLink}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
