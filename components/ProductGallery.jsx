"use client";

// الديسكتوب (ماوس + ≥1024): مروحة FeatureGrid زي ما هي
// الموبايل والتابلت: دك كروت بالسحب، الكارت اللي في النص بيقف مستقيم والباقي بيميل ويصغر حسب السحب
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import FanReveal from "./FanReveal";

const CARD_W = 230; // عرض الكارت في المروحة (px)
const MAX_TOTAL = 448; // عرض عمود الصور = 28rem
const STAGGER = 80; // ms
const MAX_FAN = 6; // أقصى عدد كروت في مروحة الديسكتوب
const MAX_ALL = 10; // أقصى عدد صور في الدك واللايت بوكس

const FAN = [
  "fan:h-[310px] fan:w-[230px] fan:shrink-0 fan:origin-bottom fan:aspect-auto",
  "fan:ms-[var(--ml)]",
  "fan:[transform:rotate(var(--r))_translate(var(--sx),var(--y))]",
  "fan:fan-before:[--sx:calc(var(--d)_*_-26px)]",
  "fan:fan-after:[--sx:calc(var(--d)_*_26px)]",
  "fan:hover:z-20 fan:hover:shadow-[0_30px_60px_-24px_rgba(0,0,0,0.7)] fan:hover:[transform:rotate(0deg)_translateY(-26px)_scale(1.06)]",
  "fan:focus-within:z-20 fan:focus-within:[transform:rotate(0deg)_translateY(-26px)_scale(1.06)]",
  "fan:group-data-[fan=closed]/fan:ms-[var(--ml0)]",
  "fan:group-data-[fan=closed]/fan:[transform:rotate(0deg)_translateY(0px)]",
  "fan:group-data-[fan=revealing]/fan:duration-[900ms]",
  "fan:group-data-[fan=revealing]/fan:[transition-delay:var(--delay)]",
].join(" ");

/* ───────────── دك الموبايل ───────────── */
function MobileDeck({ items, name, onOpen }) {
  const scroller = useRef(null);
  const cards = useRef([]);
  const raf = useRef(0);
  const [cur, setCur] = useState(0);

  // بيحسب موضع السحب ويطبّق الميل/الحجم/الشفافية على كل كارت مباشرة (من غير re-render)
  const update = useCallback(() => {
    const el = scroller.current;
    const list = cards.current.filter(Boolean);
    if (!el || !list.length) return;

    const step = list[1]
      ? Math.abs(list[1].offsetLeft - list[0].offsetLeft)
      : list[0].offsetWidth;
    const pos = Math.abs(el.scrollLeft) / (step || 1);
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;

    list.forEach((c, i) => {
      const d = i - pos;
      const a = Math.min(Math.abs(d), 1);
      c.style.transform = `rotate(${(d * 4 * sign).toFixed(2)}deg) translateY(${(
        Math.min(d * d, 4) * 9
      ).toFixed(1)}px) scale(${(1 - a * 0.07).toFixed(3)})`;
      c.style.opacity = (1 - a * 0.4).toFixed(2);
      c.style.zIndex = String(10 - Math.round(Math.abs(d)));
    });

    const idx = Math.max(0, Math.min(list.length - 1, Math.round(pos)));
    setCur((p) => (p === idx ? p : idx));
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf.current);
    };
  }, [update]);

  const onScroll = () => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(update);
  };

  const center = (i) =>
    cards.current[i]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });

  return (
    <div>
      <ul
        ref={scroller}
        onScroll={onScroll}
        className="relative mx-[calc(50%-50vw)] flex w-screen snap-x snap-mandatory items-center overflow-x-auto px-[calc(50vw-min(34vw,10rem))] py-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((img, i) => (
          <li
            key={img.publicId}
            ref={(el) => (cards.current[i] = el)}
            className="relative aspect-[3/4] w-[68vw] max-w-[20rem] shrink-0 origin-bottom snap-center overflow-hidden rounded-xl2 bg-brand-dark shadow-[0_18px_40px_-22px_rgba(0,0,0,0.6)] ring-1 ring-inset ring-white/15 will-change-transform -ms-8 first:ms-0"
          >
            <Image
              src={img.url}
              alt={`${name} - صورة ${i + 1}`}
              fill
              priority={i === 0}
              sizes="(min-width: 640px) 320px, 68vw"
              className="object-cover"
            />
            {/* الكارت اللي في النص بيفتح كبير، والجانبي بيتوسّط الأول */}
            <button
              type="button"
              onClick={() => (i === cur ? onOpen(i) : center(i))}
              aria-label={i === cur ? `تكبير الصورة ${i + 1}` : `عرض الصورة ${i + 1}`}
              className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sand"
            />
          </li>
        ))}
      </ul>

      {items.length > 1 && (
        <div className="flex justify-center gap-2" role="tablist" aria-label="صور المنتج">
          {items.map((img, i) => (
            <button
              key={img.publicId}
              type="button"
              role="tab"
              aria-selected={i === cur}
              aria-label={`الصورة ${i + 1}`}
              onClick={() => center(i)}
              className={`h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                i === cur ? "w-7 bg-sand" : "w-1.5 bg-white/35"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────────── المعرض ───────────── */
export default function ProductGallery({ images, name }) {
  const [open, setOpen] = useState(null); // رقم الصورة المفتوحة أو null
  const touchX = useRef(null);

  const all = images.slice(0, MAX_ALL);
  const fanItems = all.slice(0, MAX_FAN);
  const n = all.length;
  const fn = fanItems.length;

  // Esc للقفل، والأسهم للتنقل (RTL: الشمال = التالي)
  useEffect(() => {
    if (open == null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") setOpen((i) => (i + 1) % n);
      if (e.key === "ArrowRight") setOpen((i) => (i - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, n]);

  if (!n) return null;

  const gaps = Math.max(fn - 1, 1);
  const settleMs = Math.round(900 + ((fn - 1) / 2) * STAGGER + 150);
  const navBtn =
    "absolute top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-brand-dark text-white ring-1 ring-sand/40 transition hover:bg-sand hover:text-brand-dark";

  // سحب بالصباع جوه اللايت بوكس (RTL: السحب لليمين = التالي)
  const onTouchEnd = (e) => {
    if (touchX.current == null || n < 2) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    setOpen((i) => (dx > 0 ? (i + 1) % n : (i - 1 + n) % n));
  };

  return (
    <>
      {/* موبايل وتابلت */}
      <div className="fan:hidden">
        <MobileDeck items={all} name={name} onOpen={setOpen} />
      </div>

      {/* ديسكتوب: مروحة */}
      <div className="hidden fan:block">
        <FanReveal
          settleMs={settleMs}
          className="[--d:1] rtl:[--d:-1] fan:flex fan:justify-center fan:gap-0 fan:overflow-x-clip fan:pb-8 fan:pt-10"
          style={{
            "--gaps": gaps,
            "--ml-all": `calc(clamp(44px, calc((${MAX_TOTAL}px - ${CARD_W}px) / var(--gaps)), 190px) - ${CARD_W}px)`,
          }}
        >
          {fanItems.map((img, i) => {
            const k = i - (fn - 1) / 2;
            return (
              <li
                key={img.publicId}
                style={{
                  "--r": `${(k * 5).toFixed(2)}deg`,
                  "--y": `${Math.round(k * k * 7)}px`,
                  "--ml": i === 0 ? "0px" : "var(--ml-all)",
                  "--ml0": i === 0 ? "0px" : `-${CARD_W}px`,
                  "--delay": `${Math.round(Math.abs(k) * STAGGER)}ms`,
                }}
                className={`group relative isolate aspect-[3/4] overflow-hidden rounded-xl2 bg-brand-dark shadow-[0_18px_40px_-22px_rgba(0,0,0,0.55)] ring-1 ring-inset ring-white/15 transition-[transform,box-shadow,margin-inline-start] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] [--sx:0px] motion-reduce:transition-none ${FAN}`}
              >
                <Image
                  src={img.url}
                  alt={`${name} - صورة ${i + 1}`}
                  fill
                  sizes="230px"
                  className="object-cover transition-transform duration-700 motion-reduce:transition-none fan:group-hover:scale-105"
                />
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  aria-label={`تكبير الصورة ${i + 1}`}
                  className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sand"
                />
              </li>
            );
          })}
        </FanReveal>
      </div>

      {open != null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={name}
          className="fixed inset-0 z-[100] grid place-items-center bg-ink/90 p-4"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="relative h-[80vh] w-[min(92vw,44rem)]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={all[open].publicId}
              src={all[open].url}
              alt={`${name} - صورة ${open + 1}`}
              fill
              sizes="(min-width: 768px) 704px, 92vw"
              className="animate-fadeIn rounded-xl2 object-contain"
            />
            {n > 1 && (
              <>
                <button
                  type="button"
                  aria-label="الصورة السابقة"
                  onClick={() => setOpen((open - 1 + n) % n)}
                  className={`${navBtn} end-2 hidden sm:grid`}
                >
                  <CaretRight size={20} weight="bold" />
                </button>
                <button
                  type="button"
                  aria-label="الصورة التالية"
                  onClick={() => setOpen((open + 1) % n)}
                  className={`${navBtn} start-2 hidden sm:grid`}
                >
                  <CaretLeft size={20} weight="bold" />
                </button>
              </>
            )}
          </div>

          {n > 1 && (
            <span className="absolute bottom-6 start-1/2 -translate-x-1/2 rounded-full bg-brand-dark px-3 py-1 text-xs font-bold tabular-nums text-white ring-1 ring-sand/40 rtl:translate-x-1/2">
              {(open + 1).toLocaleString("ar-SA")} / {n.toLocaleString("ar-SA")}
            </span>
          )}

          <button
            type="button"
            autoFocus
            aria-label="إغلاق"
            onClick={() => setOpen(null)}
            className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-brand-dark text-white ring-1 ring-sand/40 transition hover:bg-sand hover:text-brand-dark"
          >
            <X size={20} weight="bold" />
          </button>
        </div>
      )}
    </>
  );
}