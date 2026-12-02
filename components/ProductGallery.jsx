"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CaretLeft, CaretRight, X, ArrowsOut } from "@phosphor-icons/react";

const MAX_ALL = 10;

// أركان الكاميرا (viewfinder)
const CORNERS = [
  "top-5 start-5 border-t-2 border-s-2 rounded-ss-lg",
  "top-5 end-5 border-t-2 border-e-2 rounded-se-lg",
  "bottom-5 start-5 border-b-2 border-s-2 rounded-es-lg",
  "bottom-5 end-5 border-b-2 border-e-2 rounded-ee-lg",
];

export default function ProductGallery({ images, name }) {
  const all = (images ?? []).slice(0, MAX_ALL);
  const n = all.length;

  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const touchX = useRef(null);

  const step = (d) => n > 1 && setIdx((i) => (i + d + n) % n);

  // لوحة المفاتيح في اللايت بوكس (RTL: الشمال = التالي)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") step(1);
      if (e.key === "ArrowRight") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, n]);

  if (!n) return null;

  // سحب بالصباع (RTL: السحب لليمين = التالي)
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    step(dx > 0 ? 1 : -1);
  };

  const arrow =
    "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-brand-dark text-white shadow-lg transition hover:bg-brand";

  return (
    <>
      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-24px_rgba(0,0,0,0.55)]">
        <div
          className="relative aspect-[4/3]"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          {all.map((im, i) => (
            <Image
              key={im.publicId ?? im.url}
              src={im.url}
              alt={i === idx ? `${name} - صورة ${i + 1}` : ""}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 448px, 92vw"
              className={`object-contain p-8 transition-opacity duration-500 motion-reduce:transition-none md:p-12 ${
                i === idx ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}

          {CORNERS.map((c) => (
            <span
              key={c}
              aria-hidden="true"
              className={`pointer-events-none absolute size-7 border-brand/40 ${c}`}
            />
          ))}

          <div
            dir="ltr"
            className="pointer-events-none absolute left-9 top-8 flex items-center gap-2 rounded-full bg-brand-dark px-3 py-1 text-[10px] font-extrabold tracking-widest text-white"
          >
            <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
            REC
          </div>

          {/* تكبير */}
          <button
            type="button"
            aria-label="تكبير الصورة"
            onClick={() => setOpen(true)}
            className="absolute bottom-8 end-8 grid size-10 place-items-center rounded-full bg-white text-brand-dark shadow ring-1 ring-ink/10 transition hover:bg-brand-soft"
          >
            <ArrowsOut size={18} weight="bold" />
          </button>

          {n > 1 && (
            <>
              <button
                type="button"
                aria-label="الصورة السابقة"
                onClick={() => step(-1)}
                className={`${arrow} end-4`}
              >
                <CaretRight size={18} weight="bold" />
              </button>
              <button
                type="button"
                aria-label="الصورة التالية"
                onClick={() => step(1)}
                className={`${arrow} start-4`}
              >
                <CaretLeft size={18} weight="bold" />
              </button>
            </>
          )}
        </div>

        {n > 1 && (
          <div className="no-scrollbar flex justify-center gap-2.5 overflow-x-auto border-t border-ink/10 px-4 py-3">
            {all.map((im, i) => (
              <button
                key={im.publicId ?? im.url}
                type="button"
                aria-label={`صورة ${i + 1}`}
                aria-pressed={i === idx}
                onClick={() => setIdx(i)}
                className={`relative size-14 shrink-0 overflow-hidden rounded-lg bg-white ring-2 transition ${
                  i === idx ? "ring-brand" : "opacity-60 ring-ink/10 hover:opacity-100"
                }`}
              >
                <Image src={im.url} alt="" fill sizes="56px" className="object-contain p-1" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* لايت بوكس */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={name}
          className="fixed inset-0 z-[100] grid place-items-center bg-ink/90 p-4"
          onClick={() => setOpen(false)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="relative h-[80vh] w-[min(92vw,44rem)] rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={all[idx].publicId ?? all[idx].url}
              src={all[idx].url}
              alt={`${name} - صورة ${idx + 1}`}
              fill
              sizes="(min-width: 768px) 704px, 92vw"
              className="animate-fadeIn object-contain p-6"
            />
            {n > 1 && (
              <>
                <button
                  type="button"
                  aria-label="الصورة السابقة"
                  onClick={() => step(-1)}
                  className={`${arrow} end-3 hidden sm:grid`}
                >
                  <CaretRight size={18} weight="bold" />
                </button>
                <button
                  type="button"
                  aria-label="الصورة التالية"
                  onClick={() => step(1)}
                  className={`${arrow} start-3 hidden sm:grid`}
                >
                  <CaretLeft size={18} weight="bold" />
                </button>
              </>
            )}
          </div>

          {n > 1 && (
            <span className="absolute bottom-6 rounded-full bg-brand-dark px-3 py-1 text-xs font-bold tabular-nums text-white">
              {(idx + 1).toLocaleString("ar-SA")} / {n.toLocaleString("ar-SA")}
            </span>
          )}

          <button
            type="button"
            autoFocus
            aria-label="إغلاق"
            onClick={() => setOpen(false)}
            className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-brand-dark text-white ring-1 ring-sand/40 transition hover:bg-sand hover:text-brand-dark"
          >
            <X size={20} weight="bold" />
          </button>
        </div>
      )}
    </>
  );
}