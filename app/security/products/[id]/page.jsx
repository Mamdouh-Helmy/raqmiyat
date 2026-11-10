import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductGallery from "@/components/ProductGallery";
import { getProductById } from "@/lib/products";
import { productWhatsappLink } from "@/lib/whatsapp";
import { formatPrice } from "@/lib/format";
import { LATTICE } from "@/lib/lattice";
import { SECURITY_URL } from "@/lib/site";

export const revalidate = 60;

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
        className="overflow-x-clip bg-brand pb-10 pt-24 text-white md:pb-24 md:pt-36"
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

          {/* موبايل: الاسم ← الصور ← السعر. ديسكتوب: النص في عمود والصور في عمود */}
          <div className="mt-6 grid gap-y-2 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-x-24 lg:gap-y-0">
            <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
              <p className="text-sm font-bold text-sand">أنظمة المراقبة</p>
              <h1 className="mt-3 font-heading text-4xl font-extrabold leading-tight md:text-6xl">
                {product.name}
              </h1>
            </div>

            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
              <ProductGallery images={product.images} name={product.name} />
            </div>

            <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 lg:mt-8">
                <span className="font-heading text-4xl font-extrabold md:text-5xl">
                  {formatPrice(product.discountPrice ?? product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-white/40 line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="rounded-full bg-sand px-3 py-1 text-xs font-extrabold text-brand-dark">
                      وفّر {product.discountPercent.toLocaleString("ar-SA")}٪
                    </span>
                  </>
                )}
              </div>

              {/* الزرار هنا للديسكتوب بس، والموبايل ليه شريط ثابت تحت */}
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 hidden items-center justify-center gap-3 rounded-full bg-[#25D366] px-9 py-4 font-bold text-white transition hover:brightness-95 lg:inline-flex"
              >
                <WhatsappLogo size={24} weight="fill" />
                اطلب عبر واتساب
              </a>
              <p className="mt-3 hidden text-xs text-white/55 lg:block">
                هيفتح واتساب برسالة جاهزة فيها اسم المنتج وسعره ورابطه.
              </p>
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