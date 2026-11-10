import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

function serialize(p) {
  const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
  return {
    id: String(p._id),
    name: p.name,
    description: p.description || "",
    price: p.price,
    discountPrice: hasDiscount ? p.discountPrice : null,
    discountPercent: hasDiscount
      ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
      : 0,
    visible: p.visible !== false,
    images: (p.images || []).map((i) => ({ url: i.url, publicId: i.publicId })),
  };
}

// للقائمة في /security وللـ sitemap: الظاهر بس
export async function getVisibleProducts() {
  try {
    await connectDB();
    const docs = await Product.find({ section: "security", visible: true })
      .sort({ createdAt: -1 })
      .limit(24)
      .lean();
    return docs.map(serialize);
  } catch (err) {
    console.error(err);
    return [];
  }
}

// لصفحة المنتج: بيرجّع المنتج حتى لو مخفي (يتفتح بالرابط بس)
export async function getProductById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  try {
    await connectDB();
    const doc = await Product.findOne({ _id: id, section: "security" }).lean();
    return doc ? serialize(doc) : null;
  } catch (err) {
    console.error(err);
    return null;
  }
}