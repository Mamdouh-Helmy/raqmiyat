import { NextResponse } from "next/server";
import cloudinary, { PRODUCT_FOLDER } from "@/lib/cloudinary";
import { requireAdmin } from "@/lib/requireAdmin";

export async function POST(req) {
  const session = await requireAdmin(req);
  if (!session) return NextResponse.json({ error: "غير مصرح." }, { status: 401 });

  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder: PRODUCT_FOLDER };
  const signature = cloudinary.utils.api_sign_request(
    params,
    process.env.CLOUDINARY_API_SECRET
  );

  return NextResponse.json({
    signature,
    timestamp,
    folder: PRODUCT_FOLDER,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
}