import { physio } from "./physio";
import type { ClinicConfig } from "./types";

// REGISTRY-START (scripts/new-physio-clinic.mjs adds clinics here)
const REGISTRY: Record<string, ClinicConfig> = { physio };
// REGISTRY-END

// Which clinic this deployment serves. Set NEXT_PUBLIC_PHYSIO_CLINIC=<slug> on the clinic's own Vercel project. Default: the Motion Physio demo.
export const ACTIVE: ClinicConfig = REGISTRY[process.env.NEXT_PUBLIC_PHYSIO_CLINIC ?? "physio"] ?? physio;
