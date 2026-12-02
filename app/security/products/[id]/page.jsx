import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  WhatsappLogo,
  ShieldCheck,
  Wrench,
  Headphones,
} from "@phosphor-icons/react/dist/ssr";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductGallery from "@/components/ProductGallery";
import { getProductById } from "@/lib/products";
import { productWhatsappLink } from "@/lib/whatsapp";
import { formatPrice } from "@/lib/format";
import { LATTICE } from "@/lib/lattice";
import { SECURITY_URL } from "@/lib/site";

export const revalidate = 60;

// نص مؤقت: عدّله حسب الواقع أو شيل الشريط
const PERKS = [
  { Icon: ShieldCheck, title: "ضمان", text: "ضمان على المنتج" },
  { Icon: Wrench, title: "تركيب", text: "تركيب احترافي" },
  { Icon: Headphones, title: "دعم فني", text: "متابعة بعد الشراء" },
];

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return {};

  // المنتج المخفي: يفتح بالرابط بس ومايتفهرسش
  if (!product.visible) {
    return {
      title: product.name,
      robots: { index: false, follow: false },
    };
  }

  const description =
    product.description.slice(0, 150) || `${product.name} من رقميات لأنظمة المراقبة.`;
  const url = `${SECURITY_URL.replace(/\/$/, "")}/products/${product.id}`;

  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "ar_SA",
      siteName: "رقميات",
      title: `${product.name} | رقميات`,
      description,
      url,
      images: product.images[0] ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const hasDiscount = product.discountPrice != null;
  const whatsapp = productWhatsappLink(product);

  return (
    // pb-24 على الموبايل عشان شريط الطلب الثابت ما يغطيش آخر الصفحة
    <main className="bg-paper pb-24 lg:pb-0">
      <Navbar site="security" />

      <section
        className="overflow-x-clip bg-brand pb-12 pt-24 text-white md:pb-24 md:pt-36"
        style={LATTICE}
      >
        <div className="container-x">
          <Link
            href="/#products"
            className="inline-flex items-center gap-2 text-sm font-bold text-white/70 transition hover:text-white"
          >
            <ArrowRight size={16} weight="bold" />
            كل المنتجات
          </Link>

          <div className="mt-6 grid items-center gap-10 lg:mt-10 lg:grid-cols-2 lg:gap-20">
            {/* الصور: فوق على الموبايل */}
            <div className="mx-auto w-full max-w-[34rem] lg:order-2">
              <ProductGallery images={product.images} name={product.name} />
            </div>

            {/* النص */}
            <div className="lg:order-1">
              <p className="text-sm font-bold text-sand">أنظمة المراقبة</p>
              <h1
                dir="auto"
                className="mt-3 font-sans text-3xl font-extrabold leading-tight md:text-5xl"
              >
                {product.name}
              </h1>

              <div className="mt-7 flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span className="font-heading text-5xl font-extrabold md:text-6xl">
                  {formatPrice(product.discountPrice ?? product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-xl text-white/40 line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="rounded-full bg-sand px-3 py-1 text-xs font-extrabold text-brand-dark">
                      وفّر {product.discountPercent.toLocaleString("ar-SA")}٪
                    </span>
                  </>
                )}
              </div>

              {product.description && (
                <p className="mt-6 line-clamp-4 max-w-xl whitespace-pre-line leading-loose text-white/70">
                  {product.description}
                </p>
              )}

              {/* الزرار هنا للديسكتوب بس، والموبايل ليه شريط ثابت تحت */}
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 hidden items-center justify-center gap-3 rounded-full bg-[#25D366] px-9 py-4 font-bold text-white transition hover:brightness-95 lg:inline-flex"
              >
                <WhatsappLogo size={24} weight="fill" />
                اطلب عبر واتساب
              </a>
              <p className="mt-3 hidden text-xs text-white/55 lg:block">
                هيفتح واتساب برسالة جاهزة فيها اسم المنتج وسعره ورابطه.
              </p>

              {/* شريط المميزات */}
              <ul className="mt-10 grid gap-3 border-t border-white/10 pt-8 sm:grid-cols-3">
                {PERKS.map(({ Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/10 text-sand">
                      <Icon size={22} weight="duotone" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-sm font-bold">{title}</span>
                      <span className="block text-xs text-white/60">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {product.description && (
        <section className="container-x py-12 md:py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className="mb-4 border-b border-dashed border-brand/25 pb-3 text-sm font-bold text-brand">
              عن المنتج
            </h2>
            <p className="whitespace-pre-line leading-loose text-ink/75">
              {product.description}
            </p>
          </div>
        </section>
      )}

      <Footer site="security" />

      {/* شريط الطلب الثابت: موبايل وتابلت */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-white/10 bg-brand-dark px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-white lg:hidden">
        <div className="min-w-0 leading-tight">
          {hasDiscount && (
            <span className="block text-xs text-white/45 line-through">
              {formatPrice(product.price)}
            </span>
          )}
          <span className="block font-heading text-2xl font-extrabold">
            {formatPrice(product.discountPrice ?? product.price)}
          </span>
        </div>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="ms-auto inline-flex max-w-[15rem] flex-1 items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-3.5 font-bold text-white transition active:brightness-90"
        >
          <WhatsappLogo size={22} weight="fill" />
          اطلب عبر واتساب
        </a>
      </div>
    </main>
  );
}