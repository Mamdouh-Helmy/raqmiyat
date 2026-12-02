// components/PdfModal.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import {
  X,
  DownloadSimple,
  CaretLeft,
  CaretRight,
  CornersOut,
  CornersIn,
} from "@phosphor-icons/react";

export const PROFILE_PDF = "/raqmiyat-profile.pdf";

// الصفحات: public/profile/page-1.webp ... page-18.webp  (+ thumb-N.webp للمصغّرات)
// الترتيب والعدد لازم يطابقوا صفحات الـ PDF بالظبط
const PAGES = [
  "الغلاف",
  "من نحن",
  "رؤيتنا ومهمتنا",
  "خدماتنا",
  "الحلول والأنظمة",
  "تكامل الأنظمة",
  "منهجية العمل",
  "لماذا رقميات؟",
  "لماذا نختلف",
  "أعمالنا",
  "أرقامنا",
  "متجر إلكتروني",
  "نظام مراقبة",
  "مخزون وفواتير",
  "حجز مواعيد",
  "لوحة تحليل مبيعات",
  "ربط الدفع وواتساب",
  "تواصل معنا",
];

const LAST = PAGES.length - 1;
const pageSrc = (i) => `/profile/page-${i + 1}.webp`;
const thumbSrc = (i) => `/profile/thumb-${i + 1}.webp`;
const pad = (n) => String(n).padStart(2, "0");

const iconBtn =
  "flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/90 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/20 hover:text-white active:scale-95";

const arrowBtn =
  "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md transition hover:bg-[#c6f07a] hover:text-[#06110c] active:scale-95 disabled:pointer-events-none disabled:opacity-0 sm:flex sm:h-14 sm:w-14";

export default function PdfModal({ open, onClose }) {
  const dialogRef = useRef(null);
  const startX = useRef(null);
  const moved = useRef(false);
  const thumbRefs = useRef([]);

  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [armed, setArmed] = useState(false); // الصور بتتحمّل أول مرة يتفتح فيها بس
  const [prevOpen, setPrevOpen] = useState(open);
  const [isFull, setIsFull] = useState(false);

  // عند الفتح: ارجع لأول صفحة + ابدأ تحميل الصور (أثناء الـ render بدل useEffect)
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setIndex(0);
      setArmed(true);
    }
  }

  const go = (d) => setIndex((i) => Math.min(LAST, Math.max(0, i + d)));

  // كيبورد + قفل السكرول + فوكس
  useEffect(() => {
    if (!open) return;

    // الموقع RTL: السهم الشمال = الصفحة الجاية
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") setIndex((i) => Math.min(LAST, i + 1));
      else if (e.key === "ArrowRight") setIndex((i) => Math.max(0, i - 1));
      else if (e.key === "Home") setIndex(0);
      else if (e.key === "End") setIndex(LAST);
    };
    window.addEventListener("keydown", onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      if (document.fullscreenElement) document.exitFullscreen?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    const onFs = () => setIsFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  // مع 18 صفحة شريط المصغّرات بيسكرول: خلّي المصغّرة الحالية ظاهرة دايماً
  useEffect(() => {
    if (!open) return;
    thumbRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [index, open]);

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else dialogRef.current?.requestFullscreen?.();
  }

  // ───── السحب بالإصبع / الماوس ─────
  function onPointerDown(e) {
    if (e.target.closest("button, a")) return;
    startX.current = e.clientX;
    moved.current = false;
    setDragging(true);
  }

  function onPointerMove(e) {
    if (startX.current === null) return;
    let dx = e.clientX - startX.current;
    if (Math.abs(dx) > 6) moved.current = true;
    // مقاومة عند أول وآخر صفحة
    if ((dx > 0 && index === LAST) || (dx < 0 && index === 0)) dx *= 0.25;
    setDragX(dx);
  }

  function endDrag(e) {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    setDragging(false);
    setDragX(0);
    // RTL: السحب لليمين = الصفحة الجاية (زي الكتاب العربي)
    if (dx > 60) go(1);
    else if (dx < -60) go(-1);
  }

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="الملف التعريفي لرقميات"
      aria-hidden={!open}
      className={`fixed inset-0 z-[60] flex h-[100dvh] flex-col overflow-hidden bg-[#06110c]/90 text-white outline-none backdrop-blur-xl transition-[opacity,visibility] duration-300 ${
        open ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
      }`}
    >
      {/* إضاءات الخلفية */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 right-1/4 h-[28rem] w-[28rem] rounded-full bg-[#2e7d57]/30 blur-[120px]" />
        <div className="absolute -bottom-40 left-1/4 h-[26rem] w-[26rem] rounded-full bg-[#c6f07a]/10 blur-[120px]" />
      </div>

      {/* ───── الشريط العلوي ───── */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-wide text-[#c6f07a]">
            رقميات · 2026
          </p>
          <h2 className="truncate font-heading text-lg sm:text-2xl">
            الملف التعريفي
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={PROFILE_PDF}
            download="Raqmiyat-Company-Profile.pdf"
            className="flex h-10 items-center gap-2 rounded-full bg-[#c6f07a] px-4 text-xs font-black text-[#06110c] transition hover:brightness-105 active:scale-95 sm:px-5 sm:text-sm"
          >
            <DownloadSimple size={18} weight="bold" />
            <span className="hidden sm:inline">تحميل PDF</span>
            <span className="sm:hidden">تحميل</span>
          </a>

          <button
            type="button"
            onClick={toggleFull}
            aria-label={isFull ? "إنهاء ملء الشاشة" : "ملء الشاشة"}
            className={`${iconBtn} hidden md:flex`}
          >
            {isFull ? (
              <CornersIn size={20} weight="bold" />
            ) : (
              <CornersOut size={20} weight="bold" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className={iconBtn}
          >
            <X size={20} weight="bold" />
          </button>
        </div>
      </header>

      {/* شريط التقدّم */}
      <div className="relative z-10 mx-4 h-0.5 overflow-hidden rounded-full bg-white/10 sm:mx-8">
        <div
          className="h-full rounded-full bg-[#c6f07a] transition-[width] duration-500 ease-out"
          style={{ width: `${((index + 1) / PAGES.length) * 100}%` }}
        />
      </div>

      {/* ───── المسرح ───── */}
      <div className="relative z-10 min-h-0 flex-1">
        {/* السابق (يمين) */}
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="الصفحة السابقة"
          className={`${arrowBtn} right-2 sm:right-6`}
        >
          <CaretRight size={24} weight="bold" />
        </button>

        {/* التالي (شمال) */}
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === LAST}
          aria-label="الصفحة التالية"
          className={`${arrowBtn} left-2 sm:left-6`}
        >
          <CaretLeft size={24} weight="bold" />
        </button>

        <div
          className="h-full w-full touch-pan-y select-none overflow-hidden"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
        >
          <div
            dir="rtl"
            className="flex h-full w-full"
            style={{
              transform: `translateX(calc(${index * 100}% + ${dragX}px))`,
              transition: dragging
                ? "none"
                : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {PAGES.map((title, i) => (
              <div
                key={title}
                aria-hidden={i !== index}
                onClick={(e) => {
                  if (e.target === e.currentTarget && !moved.current) onClose();
                }}
                className="flex h-full w-full shrink-0 items-center justify-center px-3 py-2 sm:px-20 sm:py-4"
              >
                {/* بنحمّل الصفحة الحالية واللي حواليها بس (مش الـ 18 مرة واحدة) */}
                {armed && Math.abs(i - index) <= 2 && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pageSrc(i)}
                    alt={`الملف التعريفي — ${title}`}
                    width={1754}
                    height={1240}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    className={`h-auto max-h-full w-auto max-w-full rounded-xl shadow-2xl shadow-black/60 ring-1 ring-white/10 transition-all duration-500 sm:rounded-2xl ${
                      i === index
                        ? "scale-100 opacity-100"
                        : "scale-95 opacity-40"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ───── الشريط السفلي ───── */}
      <footer className="relative z-10 px-4 pb-4 pt-2 sm:px-8 sm:pb-6">
        <div className="mb-3 flex items-center justify-between sm:mb-4">
          <p className="text-sm font-bold sm:text-base">{PAGES[index]}</p>
          <p
            dir="ltr"
            className="font-heading text-sm tabular-nums text-white/60"
          >
            <span className="text-[#c6f07a]">{pad(index + 1)}</span>
            {" / "}
            {pad(PAGES.length)}
          </p>
        </div>

        {/* المصغّرات: ديسكتوب */}
        <div
          dir="rtl"
          className="hidden items-center gap-2.5 overflow-x-auto py-1 [justify-content:safe_center] [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden"
        >
          {PAGES.map((title, i) => (
            <button
              key={title}
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`الذهاب إلى ${title}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative aspect-[1754/1240] w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition-all duration-300 lg:w-28 ${
                i === index
                  ? "-translate-y-1 ring-[#c6f07a]"
                  : "opacity-50 ring-white/10 hover:opacity-100"
              }`}
            >
              {armed && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbSrc(i)}
                  alt=""
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              )}
              <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 text-[10px] font-bold tabular-nums">
                {pad(i + 1)}
              </span>
            </button>
          ))}
        </div>

        {/* نقاط + تلميح: موبايل */}
        <div className="sm:hidden">
          <div dir="rtl" className="flex items-center justify-center gap-1.5">
            {PAGES.map((title, i) => (
              <button
                key={title}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`الذهاب إلى ${title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-6 bg-[#c6f07a]" : "w-1.5 bg-white/25"
                }`}
              />
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}