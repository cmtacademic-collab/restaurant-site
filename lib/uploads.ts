// ذخیرهٔ عکس‌های آپلودشده از پنل. فقط در سمت سرور.
// فایل‌ها در پوشهٔ uploads/ کنار پروژه می‌مانند (نه داخل public، چون فایل‌های تازه در public بعد از ساخت سرو نمی‌شوند)
// و از آدرس /uploads/<نام> نمایش داده می‌شوند. این پوشه در گیت نیست؛ روی سرور باید همراه دیتابیس بکاپ شود.

import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
export const UPLOAD_NAME_RE = /^[a-f0-9]{24}\.(webp|jpg|png)$/;

const TYPES: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  png: "image/png",
};

// نوع واقعی فایل را از محتوای آن تشخیص می‌دهیم (نه از اسم یا نوع ادعاشده)؛ SVG و بقیه پذیرفته نمی‌شوند
export function detectImageExt(b: Buffer): "webp" | "jpg" | "png" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "png";
  }
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    return "webp";
  }
  return null;
}

export async function saveUpload(buf: Buffer): Promise<string | null> {
  const ext = detectImageExt(buf);
  if (!ext) return null;
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}

export async function readUpload(
  name: string,
): Promise<{ data: Buffer; type: string } | null> {
  if (!UPLOAD_NAME_RE.test(name)) return null;
  try {
    const data = await readFile(path.join(UPLOAD_DIR, name));
    return { data, type: TYPES[name.split(".")[1]] };
  } catch {
    return null;
  }
}
