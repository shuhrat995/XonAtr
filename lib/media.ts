import { db } from "@/lib/db";

export type MediaRecord = { id: string; mime: string; bytes: Uint8Array; size: number };

export async function saveMedia(id: string, mime: string, bytes: Uint8Array) {
  const sql = await db();
  await sql`insert into media (id, mime, bytes, size) values (${id}, ${mime}, ${bytes}, ${bytes.length})
    on conflict (id) do update set bytes = excluded.bytes, mime = excluded.mime, size = excluded.size`;
}

export async function readMedia(id: string): Promise<MediaRecord | null> {
  const sql = await db();
  const [row] = await sql`select id, mime, bytes, size from media where id = ${id} limit 1`;
  if (!row) return null;
  return {
    id: String(row.id),
    mime: String(row.mime),
    bytes: row.bytes as Uint8Array,
    size: Number(row.size),
  };
}
