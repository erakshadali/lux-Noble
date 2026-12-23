import { physio } from "./physio";
import type { ClinicConfig } from "./types";

// The physio template serves one clinic config. A real clinic = a new file like physio.ts, registered here.
const REGISTRY: Record<string, ClinicConfig> = { physio };
export const ACTIVE: ClinicConfig = REGISTRY[process.env.NEXT_PUBLIC_PHYSIO_CLINIC ?? "physio"] ?? physio;
