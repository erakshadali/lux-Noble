import { amana } from "./amana";
import type { ClinicConfig } from "./types";

// REGISTRY-START (scripts/new-clinic.mjs adds clinics here)
const REGISTRY: Record<string, ClinicConfig> = { amana };
// REGISTRY-END

// Which clinic this deployment serves. Set NEXT_PUBLIC_CLINIC=<slug> on the clinic's own Vercel project. Default: the Amana demo.
export const ACTIVE: ClinicConfig = REGISTRY[process.env.NEXT_PUBLIC_CLINIC ?? "amana"] ?? amana;
