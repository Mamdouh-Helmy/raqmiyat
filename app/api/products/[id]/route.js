import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/requireAdmin";
import { parseProduct } from "@/lib/productValidate";
import { destroyImages } from "@/lib/cloudinary";

async function getId(params) {
  const { id } = await params;
  return mongoose.isValidObjectId(id) ? id : null;
}

export async function GET(req, { params }) {
  try {
    const id = await getId(params);
    if (!id) return NextResponse.json({ error: "غير موجود." }, { status: 404 });

    await connectDB();
    const product = await Product.findById(id);
    if (!product) return NextResponse.json({ error: "غير موجود." }, { status: 404 });

    if (!product.visible) {
      const session = await requireAdmin(req);
      if (!session) return NextResponse.json({ error: "غير موجود." }, { status: 404 });
    }
    return NextResponse.json({ product });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذر جلب المنتج." }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const session = await requireAdmin(req);
    if (!session) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });

    const id = await getId(params);
    if (!id) return NextResponse.json({ error: "غير موجود." }, { status: 404 });

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
    }
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
    }

    await connectDB();
    const product = await Product.findById(id);
    if (!product) return NextResponse.json({ error: "غير موجود." }, { status: 404 });

    const { errors, data } = parseProduct(body, { partial: true });

    // نقارن بالقيم النهائية (الجديد لو اتبعت، وإلا القديم)
    const finalPrice = data.price ?? product.price;
    const finalDiscount =
      "discountPrice" in data ? data.discountPrice : product.discountPrice;
    if (!errors.price && !errors.discountPrice && finalDiscount != null && finalDiscount >= finalPrice) {
      errors.discountPrice = "سعر الخصم لازم يكون أقل من السعر الأصلي.";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: "بيانات غير صحيحة.", fields: errors }, { status: 400 });
    }

    // الصور اللي اتشالت نمسحها من Cloudinary بعد نجاح الحفظ
    let removedIds = [];
    if (data.images) {
      const keep = new Set(data.images.map((i) => i.publicId));
      removedIds = product.images.map((i) => i.publicId).filter((p) => !keep.has(p));
    }

    product.set(data);
    await product.save();
    if (removedIds.length) await destroyImages(removedIds);

    return NextResponse.json({ success: true, product });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذر تعديل المنتج." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const session = await requireAdmin(req);
    if (!session) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });

    const id = await getId(params);
    if (!id) return NextResponse.json({ error: "غير موجود." }, { status: 404 });

    await connectDB();
    const product = await Product.findByIdAndDelete(id);
    if (!product) return NextResponse.json({ error: "غير موجود." }, { status: 404 });

    await destroyImages(product.images.map((i) => i.publicId));
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "تعذر حذف المنتج." }, { status: 500 });
  }
}