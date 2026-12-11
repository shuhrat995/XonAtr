import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { readMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
};

type Ctx = { params: Promise<{ name: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const { name } = await ctx.params;
  if (!/^[a-zA-Z0-9._-]+$/.test(name) || name.startsWith(".")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  const contentType = TYPES[extension];
  if (!contentType) return new NextResponse("Not found", { status: 404 });

  try {
    const record = await readMedia(name);
    if (record) {
      return new NextResponse(new Uint8Array(record.bytes), {
        status: 200,
        headers: {
          "Content-Type": record.mime,
          "Content-Length": String(record.size),
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
          "Cross-Origin-Resource-Policy": "same-site",
          "Content-Disposition": "inline",
        },
      });
    }
  } catch {
    /* baza mavjud bo'lmasa eski fayl tizimidan o'qishga harakat qilamiz */
  }

  // Migratsiyadan oldin yuklangan rasmlar uchun zaxira yo'l.
  const file = path.join(process.cwd(), "data", "uploads", name);
  if (!fs.existsSync(file)) return new NextResponse("Not found", { status: 404 });

  const buffer = fs.readFileSync(file);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(buffer.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cross-Origin-Resource-Policy": "same-site",
    },
  });
}
