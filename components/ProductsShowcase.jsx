"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "@phosphor-icons/react";
import Price from "@/components/Price";
import { LATTICE } from "@/lib/lattice";

// كل صورة ليها موضع حسب بُعدها عن المنتج المختار:
// 0 = قدّام، 1 و 2 = باينين ورا بشكل خفيف، الباقي مخفي
function layerStyle(offset) {
  const o = Math.min(offset, 3);
  return {
    transform: `translateY(${-o * 22}px) scale(${1 - o * 0.06})`,
    opacity: offset === 0 ? 1 : offset === 1 ? 0.5 : offset === 2 ? 0.22 : 0,
    zIndex: 10 - o,
  };
}

export default function ProductsShowcase({ products }) {
  const [active, setActive] = useState(0);
  if (!products?.length) return null;

  const n = products.length;
  const index = Math.min(active, n - 1);
  const current = products[index];

  return (
    <section id="products" className="section bg-brand" style={LATTICE}>
      <div className="container-x">
        <div className="mb-12 max-w-xl md:mb-16">
          <h2 className="font-heading text-4xl font-extrabold text-white md:text-6xl">
            منتجات المراقبة
          </h2>
          <p className="mt-4 leading-loose text-white/70">
            اختر المنتج واطلبه مباشرة عبر واتساب.
          </p>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-24">
          {/* القائمة: شاشة كبيرة بس */}
          <ul className="hidden max-h-[34rem] overflow-y-auto lg:block">
            {products.map((p, i) => {
              const on = i === index;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    className={`group flex w-full items-baseline gap-6 border-b border-white/10 border-s-2 py-5 ps-5 text-start outline-none transition-colors focus-visible:bg-white/5 ${
                      on ? "border-s-sand" : "border-s-transparent hover:border-s-white/25"
                    }`}
                  >
                    <span
                      className={`flex-1 font-heading text-2xl leading-snug transition-colors xl:text-3xl ${
                        on ? "text-white" : "text-white/55 group-hover:text-white/85"
                      }`}
                    >
                      {p.name}
                    </span>
                    <Price
                      value={p.discountPrice ?? p.price}
                      className={`shrink-0 text-lg font-bold tabular-nums transition-colors ${
                        on ? "text-sand" : "text-white/40"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* المنصة: الصور متكدسة زي الكروت */}
          <div>
            <div className="relative mx-auto mt-12 aspect-[4/5] w-full max-w-[20rem]">
              {products.map((p, i) => {
                const offset = (i - index + n) % n;
                return (
                  <div
                    key={p.id}
                    aria-hidden={offset !== 0}
                    style={layerStyle(offset)}
                    className="absolute inset-0 origin-top overflow-hidden rounded-xl bg-brand-dark ring-1 ring-white/15 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none"
                  >
                    {p.images[0] && (
                      <Image
                        src={p.images[0].url}
                        alt={offset === 0 ? p.name : ""}
                        fill
                        priority={i === 0}
                        sizes="(min-width: 1024px) 320px, 80vw"
                        className="object-cover"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* موبايل: اختيار بالصور المصغرة */}
            {n > 1 && (
              <div className="mt-8 flex gap-3 overflow-x-auto px-1 pb-2 lg:hidden">
                {products.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={p.name}
                    aria-pressed={i === index}
                    onClick={() => setActive(i)}
                    className={`relative size-14 shrink-0 overflow-hidden rounded-md ring-2 transition ${
                      i === index ? "ring-sand" : "opacity-55 ring-transparent"
                    }`}
                  >
                    {p.images[0] && (
                      <Image src={p.images[0].url} alt="" fill sizes="56px" className="object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}

            <div
              key={current.id}
              className="mx-auto mt-8 max-w-md animate-fadeIn text-center"
            >
              <h3 className="font-heading text-2xl text-white lg:hidden">{current.name}</h3>
              <div className="mt-2 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 lg:mt-0">
                <Price
                  value={current.discountPrice ?? current.price}
                  className="font-heading text-5xl font-extrabold text-white"
                />
                {current.discountPrice != null && (
                  <>
                    <Price
                      value={current.price}
                      className="text-lg text-white/45 line-through"
                    />
                    <span className="text-sm font-bold text-sand">
                      خصم {current.discountPercent.toLocaleString("ar-SA")}٪
                    </span>
                  </>
                )}
              </div>
              <Link
                href={`/products/${current.id}`}
                className="mt-7 inline-flex items-center gap-2 rounded-lg bg-sand px-6 py-3.5 font-bold text-brand-dark transition hover:bg-white"
              >
                تفاصيل المنتج
                <ArrowUpLeft size={18} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}