// Server-only database layer for the clinic booking system.
// Production: set DATABASE_URL (any Postgres, e.g. Neon or Supabase pooled connection).
// Local development without DATABASE_URL: an embedded Postgres (PGlite) stored in .data/physio.
// Production without DATABASE_URL: returns null and the site falls back to browser-only demo mode.
export type Q = (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;

const SCHEMA = `
create table if not exists physio_bookings (
  id text primary key,
  clinic text not null,
  ref text not null,
  service text not null,
  day text not null,
  time text not null,
  name text not null,
  phone text not null,
  note text,
  lang text not null default 'en',
  source text not null default 'website',
  status text not null default 'new',
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists physio_slot_uq on physio_bookings (clinic, day, time) where status <> 'cancelled';
alter table physio_bookings add column if not exists email text;
alter table physio_bookings add column if not exists reminded_at timestamptz;
alter table physio_bookings add column if not exists review_asked_at timestamptz;
create index if not exists physio_clinic_idx on physio_bookings (clinic, day);
create table if not exists physio_leads (
  id serial primary key,
  clinic text not null,
  name text not null,
  phone text not null,
  service text,
  note text,
  lang text not null default 'en',
  created_at timestamptz not null default now()
);
`;

let cached: Promise<Q | null> | null = null;

async function open(): Promise<Q | null> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 3, ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false } });
    const q: Q = async (text, params) => {
      const r = await pool.query(text, params as unknown[]);
      return { rows: r.rows };
    };
    await q(SCHEMA);
    return q;
  }
  if (process.env.NODE_ENV !== "production") {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("node:fs");
    mkdirSync("./.data", { recursive: true });
    const db = new PGlite("./.data/physio");
    await db.exec(SCHEMA);
    return async (text, params) => {
      const r = await db.query(text, params as unknown[]);
      return { rows: r.rows as Record<string, unknown>[] };
    };
  }
  return null;
}

export function getDb(): Promise<Q | null> {
  if (!cached) cached = open().catch((e) => { cached = null; console.error("physio db open failed", e); return null; });
  return cached;
}
