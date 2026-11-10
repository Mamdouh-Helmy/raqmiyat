"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, X, Star, Loader2 } from "lucide-react";
import { uploadImage } from "@/lib/uploadImage";

const MAX_IMAGES = 8;
const MAX_MB = 10;

export default function ImageUploader({ images, onChange, error }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function handleFiles(e) {
    const picked = Array.from(e.target.files || []);
    e.target.value = ""; // عشان نقدر نختار نفس الملف تاني
    if (picked.length === 0) return;

    setUploadError("");
    const slots = MAX_IMAGES - images.length;
    if (slots <= 0) {
      setUploadError(`الحد الأقصى ${MAX_IMAGES} صور.`);
      return;
    }

    const files = picked.slice(0, slots);
    const problems = [];
    if (picked.length > slots) problems.push(`اتقبل ${slots} صور بس (الحد الأقصى ${MAX_IMAGES}).`);

    const valid = files.filter((f) => {
      if (!f.type.startsWith("image/")) {
        problems.push(`${f.name}: مش صورة.`);
        return false;
      }
      if (f.size > MAX_MB * 1024 * 1024) {
        problems.push(`${f.name}: أكبر من ${MAX_MB}MB.`);
        return false;
      }
      return true;
    });

    if (valid.length > 0) {
      setUploading(true);
      const results = await Promise.allSettled(valid.map(uploadImage));
      const ok = results.filter((r) => r.status === "fulfilled").map((r) => r.value);
      const failed = results.length - ok.length;
      if (failed > 0) problems.push(`فشل رفع ${failed} صورة، حاول تاني.`);
      if (ok.length > 0) onChange([...images, ...ok]);
      setUploading(false);
    }

    if (problems.length) setUploadError(problems.join(" "));
  }

  function remove(index) {
    onChange(images.filter((_, i) => i !== index));
  }

  function makeMain(index) {
    if (index === 0) return;
    const next = [...images];
    const [picked] = next.splice(index, 1);
    next.unshift(picked);
    onChange(next);
  }

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {images.map((img, i) => (
          <div
            key={img.publicId}
            className="relative aspect-square rounded-xl overflow-hidden border border-ink/10 bg-ink/[0.02] group"
          >
            <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />

            {i === 0 && (
              <span className="absolute bottom-1.5 right-1.5 text-[10px] font-black text-white bg-brand px-2 py-0.5 rounded-full">
                رئيسية
              </span>
            )}

            <button
              type="button"
              onClick={() => remove(i)}
              disabled={uploading}
              aria-label="حذف الصورة"
              className="absolute top-1.5 left-1.5 w-7 h-7 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors disabled:opacity-50"
            >
              <X size={14} />
            </button>

            {i !== 0 && (
              <button
                type="button"
                onClick={() => makeMain(i)}
                disabled={uploading}
                aria-label="اجعلها الصورة الرئيسية"
                className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 hover:bg-brand text-white flex items-center justify-center transition-colors disabled:opacity-50"
              >
                <Star size={13} />
              </button>
            )}
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-xl border-2 border-dashed border-ink/15 hover:border-brand hover:bg-brand-soft text-ink/40 hover:text-brand flex flex-col items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
          >
            {uploading ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
            <span className="text-[11px] font-bold">{uploading ? "جارِ الرفع..." : "إضافة صور"}</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      <p className="text-[11px] text-ink/40 mt-2">
        من ١ لـ {MAX_IMAGES} صور، بحد أقصى {MAX_MB}MB للصورة. أول صورة هي الرئيسية، وبالنجمة تقدر تغيّرها.
      </p>
      {(uploadError || error) && (
        <p className="text-xs text-red-600 mt-1.5">{uploadError || error}</p>
      )}
    </div>
  );
}