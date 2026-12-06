"use server";

import { requireAdmin } from "@/lib/admin-auth";
import { MAX_UPLOAD_BYTES, saveUpload } from "@/lib/uploads";

export type UploadResult = { path: string } | { error: string };

// آپلود عکس غذا از پنل (فقط ادمین)
export async function uploadImageAction(fd: FormData): Promise<UploadResult> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "فایلی انتخاب نشده است." };
  if (file.size > MAX_UPLOAD_BYTES) return { error: "حجم عکس زیاد است (حداکثر ۳ مگابایت)." };
  const path = await saveUpload(Buffer.from(await file.arrayBuffer()));
  if (!path) return { error: "فقط عکس JPG، PNG یا WebP قابل قبول است." };
  return { path };
}
