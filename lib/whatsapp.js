import { SECURITY_URL } from "@/lib/site";
import { formatPrice } from "@/lib/format";

const NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
const BASE = SECURITY_URL.replace(/\/$/, "");

export function productWhatsappLink(product) {
  const price = product.discountPrice ?? product.price;
  const text = [
    "السلام عليكم، أرغب في طلب هذا المنتج:",
    product.name,
    `السعر: ${formatPrice(price)}`,
    `${BASE}/products/${product.id}`,
  ].join("\n");
  return `https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`;
}