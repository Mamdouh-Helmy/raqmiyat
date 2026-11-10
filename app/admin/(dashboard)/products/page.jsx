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

  return (
    <main className="bg-paper">
      <Navbar site="security" />

      {/* شريط أخضر رفيع: بيحافظ على شكل النافبار وفيه الرجوع */}
      <div className="bg-brand pb-5 pt-24 text-white md:pt-28" style={LATTICE}>
        <div className="container-x">
          <Link
            href="/#products"
            className="inline-flex items-center gap-2 text-sm font-bold text-white/70 transition hover:text-white"
          >
            <ArrowRight size={16} weight="bold" />
            كل المنتجات
          </Link>
        </div>
      </div>

      <section className="container-x py-10 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:pt-2">
            <h1 className="font-heading text-3xl font-extrabold leading-tight text-ink md:text-5xl">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <span className="font-heading text-4xl font-extrabold text-brand md:text-5xl">
                {formatPrice(product.discountPrice ?? product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-ink/40 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-sm font-bold text-brand">
                    وفّر {product.discountPercent.toLocaleString("ar-SA")}٪
                  </span>
                </>
              )}
            </div>

            <a
              href={productWhatsappLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-lg bg-[#25D366] px-9 py-4 font-bold text-white transition hover:brightness-95 sm:w-auto"
            >
              <WhatsappLogo size={24} weight="fill" />
              اطلب عبر واتساب
            </a>
            <p className="mt-3 text-sm text-ink/55">
              هيفتح واتساب برسالة جاهزة فيها اسم المنتج وسعره ورابطه.
            </p>

            {product.description && (
              <div className="mt-10 max-w-xl border-t border-ink/10 pt-8">
                <h2 className="mb-3 font-heading text-lg font-bold text-ink">
                  عن المنتج
                </h2>
                <p className="whitespace-pre-line leading-loose text-ink/75">
                  {product.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer site="security" />
    </main>
  );
}