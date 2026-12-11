import postgres from "postgres";
import productsSeed from "@/data/products.json";
import ordersSeed from "@/data/orders.json";
import profilesSeed from "@/data/profiles.json";
import settingsSeed from "@/data/settings.json";
import type { CustomerProfileRecord, Order, Product, SiteSettings } from "@/lib/types";

type Sql = ReturnType<typeof postgres>;

declare global {
  var __xonatirSql: Sql | undefined;
  var __xonatirReady: Promise<Sql> | undefined;
}

const SCHEMA = `
create table if not exists products (
  id text primary key,
  doc jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists orders (
  id text primary key,
  doc jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  id text primary key,
  doc jsonb not null
);

create table if not exists profiles (
  id text primary key,
  doc jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text not null default '',
  phone text,
  password_hash text,
  provider text not null default 'credentials',
  avatar text,
  role text not null default 'customer',
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create unique index if not exists users_email_unique on users(lower(email));

create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_user_id_idx on sessions(user_id);
create index if not exists orders_created_at_idx on orders(created_at desc);
create index if not exists orders_user_idx on orders((doc->>'userId'));
create index if not exists orders_phone_idx on orders((doc->'customer'->>'phone'));

create table if not exists media (
  id text primary key,
  mime text not null,
  bytes bytea not null,
  size int not null,
  created_at timestamptz not null default now()
);

create table if not exists rate_limits (
  key text primary key,
  count int not null,
  reset_at timestamptz not null
);

create table if not exists admin_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
`;

async function migrate(sql: Sql) {
  await sql.unsafe(SCHEMA);
  await sql`delete from rate_limits where reset_at < now()`;

  const [{ count: productCount }] = await sql`select count(*)::int as count from products`;
  if (Number(productCount) === 0) {
    const rows = productsSeed as unknown as Product[];
    for (const product of rows) {
      await sql`insert into products (id, doc) values (${product.id}, ${sql.json(product)}) on conflict (id) do nothing`;
    }
  }

  const [{ count: orderCount }] = await sql`select count(*)::int as count from orders`;
  if (Number(orderCount) === 0) {
    const rows = ordersSeed as unknown as Order[];
    for (const order of rows) {
      await sql`insert into orders (id, doc, created_at) values (${order.id}, ${sql.json(order)}, ${order.createdAt ?? new Date().toISOString()}) on conflict (id) do nothing`;
    }
  }

  const [{ count: profileCount }] = await sql`select count(*)::int as count from profiles`;
  if (Number(profileCount) === 0) {
    const rows = profilesSeed as unknown as CustomerProfileRecord[];
    for (const profile of rows) {
      await sql`insert into profiles (id, doc, updated_at) values (${profile.id}, ${sql.json(profile)}, ${profile.updatedAt ?? new Date().toISOString()}) on conflict (id) do nothing`;
    }
  }

  const [{ count: settingsCount }] = await sql`select count(*)::int as count from settings`;
  if (Number(settingsCount) === 0) {
    const doc = settingsSeed as unknown as SiteSettings;
    await sql`insert into settings (id, doc) values ('site', ${sql.json(doc)}) on conflict (id) do nothing`;
  }
}

export function database(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL sozlanmagan. Vercel va lokal muhitda Postgres ulanish satrini qo'shing.");
  }
  if (!globalThis.__xonatirSql) {
    globalThis.__xonatirSql = postgres(url, {
      max: Number(process.env.DATABASE_POOL_MAX) || 3,
      idle_timeout: 20,
      connect_timeout: 15,
      prepare: false,
      onnotice: () => undefined,
    });
  }
  return globalThis.__xonatirSql;
}

export function db(): Promise<Sql> {
  if (!globalThis.__xonatirReady) {
    const sql = database();
    globalThis.__xonatirReady = migrate(sql)
      .then(() => sql)
      .catch((error) => {
        globalThis.__xonatirReady = undefined;
        throw error;
      });
  }
  return globalThis.__xonatirReady;
}
