/**
 * UuidGenerator — concrete implementation of the IIdGenerator port.
 *
 * Uses the Node.js built-in `crypto.randomUUID()` (available since
 * Node 14.17 and natively in modern browsers) — zero extra dependencies.
 *
 * Layer: infrastructure
 */

import { randomUUID } from "crypto";

import type { IIdGenerator } from "@/application/ports/IIdGenerator";

export class UuidGenerator implements IIdGenerator {
  generate(): string {
    return randomUUID();
  }
}
