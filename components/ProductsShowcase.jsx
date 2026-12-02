"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpLeft,
  CaretLeft,
  CaretRight,
  WhatsappLogo,
} from "@phosphor-icons/react";
import Price from "@/components/Price";
import { formatNumber } from "@/lib/format";
import { productWhatsappLink } from "@/lib/whatsapp";
import { LATTICE } from "@/lib/lattice";

const pad = (n) => n.toLocaleString("ar-SA", { minimumIntegerDigits: 2 });

// أركان الكاميرا (viewfinder)
const CORNERS = [
  "top-5 start-5 border-t-2 border-s-2 rounded-ss-lg",
  "top-5 end-5 border-t-2 border-e-2 rounded-se-lg",
  "bottom-5 start-5 border-b-2 border-s-2 rounded-es-lg",
  "bottom-5 end-5 border-b-2 border-e-2 rounded-ee-lg",
];

export default function ProductsShowcase({ products }) {
  const [active, setActive] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const [touchX, setTouchX] = useState(null);
  if (!products?.length) return null;

  const n = products.length;
  const index = Math.min(active, n - 1);
  const current = products[index];
  const images = current.images ?? [];
  const m = images.length;
  const img = Math.min(imgIdx, Math.max(m - 1, 0));
  const hasDiscount = current.discountPrice != null;

  const selectProduct = (i) => {
    setActive((i + n) % n);
    setImgIdx(0);
  };
  const stepImage = (d) => m > 1 && setImgIdx((img + d + m) % m);

  const onTouchEnd = (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    setTouchX(null);
    if (Math.abs(dx) < 50) return;
    // الموقع RTL: سحب لليمين = التالي
    stepImage(dx > 0 ? 1 : -1);
  };

  return (
    <section id="products" className="section bg-brand" style={LATTICE}>
      <div className="container-x">
        {/* العنوان + أسهم التنقل بين المنتجات */}
        <div className="mb-10 flex items-end justify-between gap-6 md:mb-14">
          <div className="max-w-xl">
            <h2 className="font-heading text-4xl font-extrabold text-white md:text-6xl">
              منتجات المراقبة
            </h2>
            <p className="mt-4 leading-loose text-white/70">
              اختر المنتج واطلبه مباشرة عبر واتساب.
            </p>
          </div>

          {n > 1 && (
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm font-bold tabular-nums text-white/60">
                {pad(index + 1)} / {pad(n)}
              </span>
              <button
                type="button"
                aria-label="المنتج السابق"
                onClick={() => selectProduct(index - 1)}
                className="grid size-11 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
              >
                <CaretRight size={18} weight="bold" />
              </button>
              <button
                type="button"
                aria-label="المنتج التالي"
                onClick={() => selectProduct(index + 1)}
                className="grid size-11 place-items-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
              >
                <CaretLeft size={18} weight="bold" />
              </button>
            </div>
          )}
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
          {/* النص: على الموبايل تحت الصورة */}
          <div
            key={current.id}
            className="order-2 animate-fadeIn text-center lg:order-1 lg:text-start"
          >
            <p className="text-sm font-bold text-sand">أنظمة المراقبة</p>
            <h3 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-white md:text-5xl">
              {current.name}
            </h3>

            {current.description && (
              <p className="mx-auto mt-5 line-clamp-3 max-w-lg whitespace-pre-line leading-loose text-white/70 lg:mx-0">
                {current.description}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2 lg:justify-start">
              <Price
                value={current.discountPrice ?? current.price}
                className="font-heading text-5xl font-extrabold text-white md:text-6xl"
              />
              {hasDiscount && (
                <>
                  <Price
                    value={current.price}
                    className="text-xl text-white/45 line-through"
                  />
                  <span className="rounded-full bg-sand px-3 py-1 text-xs font-extrabold text-brand-dark">
                    وفّر {current.discountPercent.toLocaleString("ar-SA")}٪
                  </span>
                </>
              )}
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <a
                href={productWhatsappLink(current)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-7 py-3.5 font-bold text-white transition hover:brightness-95"
              >
                <WhatsappLogo size={22} weight="fill" />
                اطلب عبر واتساب
              </a>
              <Link
                href={`/products/${current.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-bold text-white transition hover:bg-white hover:text-brand-dark"
              >
                تفاصيل المنتج
                <ArrowUpLeft size={18} weight="bold" />
              </Link>
            </div>
          </div>

          {/* الكارت الأبيض الكبير */}
          <div className="order-1 mx-auto w-full max-w-[34rem] lg:order-2">
            <div className="overflow-hidden rounded-3xl bg-white shadow-[0_40px_80px_-24px_rgba(0,0,0,0.55)]">
              <div
                className="relative aspect-[4/3]"
                onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
                onTouchEnd={onTouchEnd}
              >
                {images.map((im, i) => (
                  <Image
                    key={im.url}
                    src={im.url}
                    alt={i === img ? current.name : ""}
                    fill
                    priority={index === 0 && i === 0}
                    sizes="(min-width: 1024px) 544px, 92vw"
                    className={`object-contain p-8 transition-opacity duration-500 motion-reduce:transition-none md:p-12 ${
                      i === img ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}

                {/* أركان الكاميرا */}
                {CORNERS.map((c) => (
                  <span
                    key={c}
                    aria-hidden="true"
                    className={`pointer-events-none absolute size-7 border-brand/40 ${c}`}
                  />
                ))}

                {/* REC */}
                <div
                  dir="ltr"
                  className="pointer-events-none absolute left-9 top-8 flex items-center gap-2 rounded-full bg-brand-dark px-3 py-1 text-[10px] font-extrabold tracking-widest text-white"
                >
                  <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
                  REC
                </div>

                {/* أسهم الصور */}
                {m > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="الصورة السابقة"
                      onClick={() => stepImage(-1)}
                      className="absolute end-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-brand-dark text-white shadow-lg transition hover:bg-brand"
                    >
                      <CaretRight size={18} weight="bold" />
                    </button>
                    <button
                      type="button"
                      aria-label="الصورة التالية"
                      onClick={() => stepImage(1)}
                      className="absolute start-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-brand-dark text-white shadow-lg transition hover:bg-brand"
                    >
                      <CaretLeft size={18} weight="bold" />
                    </button>
                  </>
                )}
              </div>

              {/* الصور المصغرة جوه الكارت */}
              {m > 1 && (
                <div className="no-scrollbar flex justify-center gap-2.5 overflow-x-auto border-t border-ink/10 px-4 py-3">
                  {images.map((im, i) => (
                    <button
                      key={im.url}
                      type="button"
                      aria-label={`صورة ${i + 1}`}
                      aria-pressed={i === img}
                      onClick={() => setImgIdx(i)}
                      className={`relative size-14 shrink-0 overflow-hidden rounded-lg bg-white ring-2 transition ${
                        i === img
                          ? "ring-brand"
                          : "opacity-60 ring-ink/10 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={im.url}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* شريط المنتجات: بيظهر بس لو في أكتر من منتج */}
        {n > 1 && (
          <div className="no-scrollbar mt-12 flex gap-3 overflow-x-auto pb-1 md:mt-16">
            {products.map((p, i) => {
              const on = i === index;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => selectProduct(i)}
                  className={`flex w-64 shrink-0 items-center gap-3 rounded-xl border p-2.5 text-start transition ${
                    on
                      ? "border-sand bg-white/10"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white">
                    {p.images?.[0] && (
                      <Image
                        src={p.images[0].url}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-contain p-1.5"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 block text-sm font-bold leading-snug text-white">
                      {p.name}
                    </span>
                    <span className="mt-1 block text-sm font-bold tabular-nums text-sand">
                      {formatNumber(p.discountPrice ?? p.price)}{" "}
                      <span className="text-xs opacity-80">ر.س</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}