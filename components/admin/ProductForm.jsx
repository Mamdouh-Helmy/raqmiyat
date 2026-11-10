"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader from "@/components/admin/ImageUploader";

function Field({ label, error, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-black text-ink mb-1.5">{label}</label>
      {children}
      {hint && !error && <p className="text-[11px] text-ink/40 mt-1.5">{hint}</p>}
      {error && <p className="text-xs text-red-600 mt-1.5">{error}</p>}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/30 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition";

export default function ProductForm({ product, onSaved, onCancel }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price != null ? String(product.price) : "");
  const [discountPrice, setDiscountPrice] = useState(
    product?.discountPrice != null ? String(product.discountPrice) : ""
  );
  const [visible, setVisible] = useState(product?.visible ?? true);
  const [images, setImages] = useState(product?.images ?? []);

  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");

  // نسبة الخصم للعرض بس
  const p = Number(price);
  const d = Number(discountPrice);
  const percent =
    discountPrice !== "" && p > 0 && d >= 0 && d < p ? Math.round(((p - d) / p) * 100) : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError("");

    // فحص سريع في المتصفح (السيرفر هو المرجع النهائي)
    const errs = {};
    if (!name.trim()) errs.name = "اسم المنتج مطلوب.";
    if (price === "" || !Number.isFinite(p) || p < 0) errs.price = "السعر غير صحيح.";
    if (discountPrice !== "") {
      if (!Number.isFinite(d) || d < 0) errs.discountPrice = "سعر الخصم غير صحيح.";
      else if (Number.isFinite(p) && d >= p) errs.discountPrice = "سعر الخصم لازم يكون أقل من السعر الأصلي.";
    }
    if (images.length === 0) errs.images = "لازم تضيف صورة واحدة على الأقل.";
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/products/${product._id}` : "/api/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          price: p,
          discountPrice: discountPrice === "" ? null : d,
          visible,
          images,
        }),
      });

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setFieldErrors(data.fields);
        setFormError(data.error || "حصل خطأ، حاول مرة أخرى.");
        return;
      }
      onSaved(data.product);
    } catch {
      setFormError("تعذر الاتصال بالسيرفر، حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label="اسم المنتج" error={fieldErrors.name}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={150}
          placeholder="مثال: كاميرا خارجية 4K"
          className={inputCls}
        />
      </Field>

      <Field label="الوصف" error={fieldErrors.description}>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={3000}
          rows={4}
          placeholder="مواصفات المنتج ومميزاته..."
          className={`${inputCls} resize-y leading-relaxed`}
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="السعر (ر.س)" error={fieldErrors.price}>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0"
            className={inputCls}
          />
        </Field>

        <Field
          label="السعر بعد الخصم (اختياري)"
          error={fieldErrors.discountPrice}
          hint={percent > 0 ? `نسبة الخصم: ${percent}%` : "سيبه فاضي لو مفيش خصم."}
        >
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="—"
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="صور المنتج">
        <ImageUploader images={images} onChange={setImages} error={fieldErrors.images} />
      </Field>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-ink/10 bg-ink/[0.02] px-4 py-3.5">
        <div>
          <p className="text-sm font-black text-ink">إظهار المنتج في الموقع</p>
          <p className="text-[11px] text-ink/40 mt-0.5">
            {visible ? "المنتج ظاهر للزوار." : "المنتج مخفي، بتشوفه إنت بس هنا."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          onClick={() => setVisible((v) => !v)}
          dir="ltr"
          className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${
            visible ? "bg-brand" : "bg-ink/20"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
              visible ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {formError && (
        <div className="border border-red-100 bg-red-50 rounded-xl px-4 py-3 text-red-600 text-sm">
          {formError}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="text-sm font-bold text-ink/50 hover:text-ink px-4 py-2.5 transition-colors"
        >
          إلغاء
        </button>
        <button
          type="submit"
          disabled={saving}
          className="text-sm font-bold text-white bg-brand hover:bg-brand-dark disabled:opacity-60 px-6 py-2.5 rounded-xl transition-colors"
        >
          {saving ? "جارِ الحفظ..." : isEdit ? "حفظ التعديلات" : "إضافة المنتج"}
        </button>
      </div>
    </form>
  );
}