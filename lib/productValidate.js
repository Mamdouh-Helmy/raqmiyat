import { PRODUCT_FOLDER } from "@/lib/cloudinary";

const MAX_IMAGES = 8;

function parseImages(raw) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_IMAGES) return null;
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  const out = [];
  for (const img of raw) {
    if (
      !img ||
      typeof img.url !== "string" ||
      typeof img.publicId !== "string" ||
      !img.url.startsWith(prefix) || // لازم الصورة تكون من حسابنا إحنا
      !img.publicId.startsWith(`${PRODUCT_FOLDER}/`)
    ) {
      return null;
    }
    out.push({ url: img.url, publicId: img.publicId });
  }
  return out;
}

// partial=true للتعديل (PATCH): بيتحقق من الحقول المبعوتة بس
export function parseProduct(body, { partial = false } = {}) {
  const errors = {};
  const data = {};
  const has = (k) => !partial || k in body;

  if (has("name")) {
    const v = typeof body.name === "string" ? body.name.trim() : "";
    if (!v || v.length > 150) errors.name = "اسم المنتج مطلوب (حتى ١٥٠ حرف).";
    else data.name = v;
  }

  if (has("description") && body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.length > 3000) {
      errors.description = "الوصف طويل زيادة (حتى ٣٠٠٠ حرف).";
    } else data.description = body.description.trim();
  }

  if (has("price")) {
    const n = Number(body.price);
    if (body.price === "" || body.price == null || !Number.isFinite(n) || n < 0) {
      errors.price = "السعر غير صحيح.";
    } else data.price = n;
  }

  if (has("discountPrice") && body.discountPrice !== undefined) {
    const raw = body.discountPrice;
    if (raw === null || raw === "") data.discountPrice = null;
    else {
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) errors.discountPrice = "سعر الخصم غير صحيح.";
      else data.discountPrice = n;
    }
  }

  if (body.visible !== undefined) {
    if (typeof body.visible !== "boolean") errors.visible = "قيمة غير صالحة.";
    else data.visible = body.visible;
  }

  if (has("images")) {
    const images = parseImages(body.images);
    if (!images) errors.images = `لازم من صورة لـ ${MAX_IMAGES} صور صالحة.`;
    else data.images = images;
  }

  return { errors, data };
}