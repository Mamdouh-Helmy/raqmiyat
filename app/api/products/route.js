import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/requireAdmin";
import { parseProduct } from "@/lib/productValidate";
import { destroyImages } from "@/lib/cloudinary";

// عام: المنتجات الظاهرة بس. الأدمن: /api/products?all=1 بيجيب الكل
export async function GET(req) {
  try {
    const wantsAll = new URL(req.url).searchParams.get("all") === "1";
    let filter = { section: "security", visible: true };

    if (wantsAll) {
      const session = await requireAdmin(req);
      if (!session) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
      filter = { section: "security" };
    }

    await connectDB();
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(200);
    return NextResponse.json({ products });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذر جلب المنتجات." }, { status: 500 });
  }
}

export async function POST(req) {
  let data;
  try {
    const session = await requireAdmin(req);
    if (!session) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
    }
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
    }

    const parsed = parseProduct(body);
    data = parsed.data;
    const errors = parsed.errors;

    if (
      !errors.price && !errors.discountPrice &&
      data.discountPrice != null && data.discountPrice >= data.price
    ) {
      errors.discountPrice = "سعر الخصم لازم يكون أقل من السعر الأصلي.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: "بيانات غير صحيحة.", fields: errors }, { status: 400 });
    }

    await connectDB();
    const product = await Product.create({ ...data, section: "security" });
    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذر إضافة المنتج." }, { status: 500 });
  }
}