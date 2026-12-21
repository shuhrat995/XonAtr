import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { currentAdmin } from "@/lib/auth-server";
import { saveMedia } from "@/lib/media";
import { demoReadOnly, forbidden, isReadOnlyDemo, isSameOrigin } from "@/lib/security";
import sharp from "sharp";

export const dynamic = "force-dynamic";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return forbidden();
  if (isReadOnlyDemo()) return demoReadOnly();
  if (!(await currentAdmin())) return NextResponse.json({ error: "Avtorizatsiya talab qilinadi" }, { status: 401 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Rasm fayli topilmadi" }, { status: 400 });
  }

  if (!ALLOWED[file.type]) {
    return NextResponse.json({ error: "Faqat JPEG, PNG, WEBP, GIF yoki AVIF rasm yuklash mumkin" }, { status: 415 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Rasm hajmi 10 MB dan oshmasligi kerak" }, { status: 413 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const processed = await sharp(buffer)
      .rotate()
      .resize(1000, 1000, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();

    const name = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}.webp`;
    await saveMedia(name, "image/webp", processed);

    return NextResponse.json({ url: `/api/uploads/${name}`, size: processed.length, type: "image/webp" });
  } catch (err) {
    return NextResponse.json({ error: "Rasm qayta ishlanmadi: " + (err instanceof Error ? err.message : "Xatolik") }, { status: 500 });
  }
}
