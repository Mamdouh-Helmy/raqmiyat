import mongoose from "mongoose";

const ImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    section: { type: String, enum: ["security"], default: "security", index: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 3000, default: "" },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0, default: null }, // السعر بعد الخصم
    images: { type: [ImageSchema], default: [] },
    visible: { type: Boolean, default: true }, // يظهر في الموقع ولا لأ
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

ProductSchema.virtual("discountPercent").get(function () {
  if (this.discountPrice == null || !this.price) return 0;
  return Math.round(((this.price - this.discountPrice) / this.price) * 100);
});

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);