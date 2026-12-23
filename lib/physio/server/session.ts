import { cookies } from "next/headers";
import { CLINIC } from "../content";
import { jwtVerify, SignJWT } from "jose";
import { timingSafeEqual, randomUUID } from "node:crypto";

// Two modes:
//  - "demo"   (default): public showcase. Every visitor only ever sees their own test bookings (cookie scoped).
//  - "clinic": a real clinic. Patients can book; only the owner (password login) can read bookings.
export type Mode = "demo" | "clinic";
export const mode = (): Mode => (process.env.AMANA_MODE === "clinic" ? "clinic" : "demo");

const OWNER = "physio_owner";
const VISITOR = "physio_v";
const secret = () => new TextEncoder().encode(process.env.AMANA_SESSION_SECRET || "dev-only-secret-change-me-in-production-please");

export function clinicConfigured(): boolean {
  return !!process.env.AMANA_OWNER_PASSWORD && !!process.env.AMANA_SESSION_SECRET;
}

export function checkPassword(input: string): boolean {
  const real = process.env.AMANA_OWNER_PASSWORD || "";
  if (!real) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startOwnerSession() {
  const token = await new SignJWT({ role: "owner" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
  (await cookies()).set(OWNER, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7 * 86400 });
}

export async function endOwnerSession() {
  (await cookies()).delete(OWNER);
}

export async function isOwner(): Promise<boolean> {
  const c = (await cookies()).get(OWNER)?.value;
  if (!c) return false;
  try {
    await jwtVerify(c, secret());
    return true;
  } catch {
    return false;
  }
}

// The data scope for the current request: a real clinic shares one scope, a demo visitor gets a private one.
export async function scopeFor(): Promise<string> {
  if (mode() === "clinic") return CLINIC.slug;
  const jar = await cookies();
  let v = jar.get(VISITOR)?.value;
  if (!v || !/^[0-9a-f-]{36}$/.test(v)) {
    v = randomUUID();
    jar.set(VISITOR, v, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  }
  return `demo:${v}`;
}
