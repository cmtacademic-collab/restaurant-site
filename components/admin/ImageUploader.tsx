"use client";

import { useRef, useState } from "react";
import { uploadImageAction } from "@/app/admin/(panel)/menu/upload-action";

// عکس گوشی معمولاً ۵ تا ۱۰ مگابایت است؛ قبل از آپلود در خود مرورگر کوچک (حداکثر ۱۰۰۰ پیکسل) و فشرده می‌شود.
async function shrink(file: File, max = 1000): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const toBlob = (type: string, q: number) =>
    new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
  const webp = await toBlob("image/webp", 0.82);
  if (webp && webp.type === "image/webp") return webp;
  const jpg = await toBlob("image/jpeg", 0.85);
  if (!jpg) throw new Error("encode");
  return jpg;
}

export default function ImageUploader({ initial, error }: { initial: string; error?: string }) {
  const [path, setPath] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setMsg("");
    try {
      const blob = await shrink(file);
      const fd = new FormData();
      fd.append("file", blob, "photo");
      const res = await uploadImageAction(fd);
      if ("error" in res) setMsg(res.error);
      else setPath(res.path);
    } catch {
      setMsg("این فایل به‌عنوان عکس باز نشد. یک عکس JPG یا PNG انتخاب کنید.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-semibold">عکس غذا (اختیاری)</span>
      <input type="hidden" name="image" value={path} />
      <div className="flex items-center gap-3">
        <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-surface text-xs text-muted">
          {path ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={path} alt="پیش‌نمایش عکس غذا" className="h-full w-full object-cover" />
          ) : (
            "بدون عکس"
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="min-h-11 rounded-full border border-border bg-white px-4 text-sm font-bold disabled:opacity-50"
          >
            {busy ? "در حال آپلود..." : path ? "📷 تعویض عکس" : "📷 انتخاب عکس"}
          </button>
          {path && !busy && (
            <button
              type="button"
              onClick={() => setPath("")}
              className="min-h-11 rounded-full px-4 text-sm font-semibold text-brand"
            >
              حذف عکس
            </button>
          )}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" onChange={onPick} className="hidden" />
      <p className="text-xs leading-6 text-muted">
        هر عکسی از گوشی یا گالری قابل قبول است؛ خودکار کوچک و سبک می‌شود.
      </p>
      {(msg || error) && (
        <p role="alert" className="text-xs text-brand">
          {msg || error}
        </p>
      )}
    </div>
  );
}
