"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  RefreshCw,
  Package,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Link2,
  Check,
} from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { SECURITY_URL } from "@/lib/site";

const fmt = (n) => Number(n).toLocaleString("ar-SA");

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | idle | error
  const [reloadKey, setReloadKey] = useState(0);

  const [editing, setEditing] = useState(null); // null | "new" | product
  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [rowErrorId, setRowErrorId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const res = await fetch("/api/products?all=1");
        if (ignore) return;
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (ignore) return;
        setProducts(data.products || []);
        setStatus("idle");
      } catch {
        if (!ignore) setStatus("error");
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [router, reloadKey]);

  // قفل سكرول الصفحة والمودال مفتوح
  useEffect(() => {
    document.body.style.overflow = editing ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [editing]);

  function refresh() {
    setStatus("loading");
    setReloadKey((k) => k + 1);
  }

  function handleSaved(saved) {
    setProducts((prev) =>
      prev.some((p) => p._id === saved._id)
        ? prev.map((p) => (p._id === saved._id ? saved : p))
        : [saved, ...prev]
    );
    setEditing(null);
  }

  // رابط المنتج على الـ subdomain (شغال للظاهر والمخفي)
  async function copyLink(p) {
    const url = `${SECURITY_URL.replace(/\/$/, "")}/products/${p._id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(p._id);
      setTimeout(() => setCopiedId((c) => (c === p._id ? null : c)), 2000);
    } catch {
      window.prompt("انسخ الرابط:", url);
    }
  }

  async function toggleVisible(p) {
    setTogglingId(p._id);
    setRowErrorId(null);
    try {
      const res = await fetch(`/api/products/${p._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visible: !p.visible }),
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProducts((prev) => prev.map((x) => (x._id === p._id ? data.product : x)));
    } catch {
      setRowErrorId(p._id);
    } finally {
      setTogglingId(null);
    }
  }

  async function deleteProduct(id) {
    setDeletingId(id);
    setRowErrorId(null);
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok && res.status !== 404) throw new Error();
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setConfirmId(null);
    } catch {
      setRowErrorId(id);
    } finally {
      setDeletingId(null);
    }
  }

  const stats = useMemo(
    () => [
      { label: "إجمالي المنتجات", value: products.length },
      { label: "ظاهرة", value: products.filter((p) => p.visible).length },
      { label: "مخفية", value: products.filter((p) => !p.visible).length },
    ],
    [products]
  );

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-ink">منتجات المراقبة</h1>
          <p className="text-ink/45 text-sm mt-1">
            المنتجات اللي بتظهر في قسم أنظمة المراقبة. المنتج المخفي ليه رابط خاص تقدر تبعته للعميل.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={refresh}
            className="flex items-center gap-2 text-sm font-bold text-brand border border-brand/20 hover:bg-brand-soft px-4 py-2.5 rounded-xl transition-colors"
          >
            <RefreshCw size={15} /> تحديث
          </button>
          <button
            onClick={() => setEditing("new")}
            className="flex items-center gap-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark px-4 py-2.5 rounded-xl transition-colors"
          >
            <Plus size={16} /> إضافة منتج
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-8 max-w-lg">
        {stats.map((s) => (
          <div key={s.label} className="border border-ink/10 rounded-2xl px-4 py-3.5 bg-white">
            <p className="text-2xl font-black text-ink tabular-nums">{s.value}</p>
            <p className="text-[11px] text-ink/40 font-bold mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {status === "error" ? (
        <div className="border border-red-100 bg-red-50 rounded-2xl p-14 text-center text-red-600 text-sm">
          تعذر تحميل المنتجات، حاول تعمل تحديث.
        </div>
      ) : products.length === 0 ? (
        <div className="border border-ink/10 rounded-2xl p-16 text-center">
          <Package size={28} className="mx-auto text-ink/20 mb-3" />
          <p className="text-ink/40 text-sm">
            {status === "loading" ? "جارِ التحميل..." : "لا يوجد منتجات حتى الآن."}
          </p>
        </div>
      ) : (
        <div className="border border-ink/10 rounded-2xl divide-y divide-ink/5 bg-white overflow-hidden">
          {products.map((p) => {
            const confirming = confirmId === p._id;
            const deleting = deletingId === p._id;
            const toggling = togglingId === p._id;
            const hasDiscount = p.discountPrice != null;
            const copied = copiedId === p._id;

            return (
              <div key={p._id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-ink/10 bg-ink/[0.02] shrink-0">
                  {p.images?.[0] && (
                    <Image
                      src={p.images[0].url}
                      alt={p.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                  {p.images?.length > 1 && (
                    <span className="absolute bottom-1 left-1 text-[10px] font-black text-white bg-black/60 px-1.5 py-0.5 rounded-full">
                      {p.images.length}+
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-black text-ink truncate">{p.name}</span>
                    {!p.visible && (
                      <span className="text-[11px] font-bold text-ink/50 bg-ink/5 px-2.5 py-1 rounded-full">
                        مخفي: بالرابط فقط
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    {hasDiscount ? (
                      <>
                        <span className="font-black text-ink">{fmt(p.discountPrice)} ر.س</span>
                        <span className="text-ink/35 line-through text-xs">{fmt(p.price)}</span>
                        <span className="text-[11px] font-bold text-brand bg-brand-soft px-2 py-0.5 rounded-full">
                          خصم {fmt(p.discountPercent)}%
                        </span>
                      </>
                    ) : (
                      <span className="font-black text-ink">{fmt(p.price)} ر.س</span>
                    )}
                  </div>
                  {p.description && (
                    <p className="text-xs text-ink/45 mt-1.5 line-clamp-1">{p.description}</p>
                  )}
                  {rowErrorId === p._id && (
                    <p className="text-[11px] text-red-600 mt-1.5">حصل خطأ، حاول مرة أخرى.</p>
                  )}
                </div>

                <div className="shrink-0 flex items-center gap-1.5">
                  {confirming ? (
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => deleteProduct(p._id)}
                        disabled={deleting}
                        className="text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 px-3.5 py-2 rounded-lg transition-colors"
                      >
                        {deleting ? "جارِ الحذف..." : "تأكيد الحذف"}
                      </button>
                      <button
                        onClick={() => setConfirmId(null)}
                        disabled={deleting}
                        className="text-xs font-bold text-ink/50 hover:text-ink transition-colors"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => copyLink(p)}
                        aria-label={`نسخ رابط ${p.name}`}
                        title={copied ? "تم النسخ" : "نسخ رابط المنتج"}
                        className={`p-2 rounded-lg transition-colors ${
                          copied
                            ? "text-green-600 bg-green-50"
                            : "text-ink/40 hover:text-ink hover:bg-ink/5"
                        }`}
                      >
                        {copied ? <Check size={16} /> : <Link2 size={16} />}
                      </button>
                      <button
                        onClick={() => toggleVisible(p)}
                        disabled={toggling}
                        aria-label={p.visible ? "إخفاء المنتج" : "إظهار المنتج"}
                        title={p.visible ? "إخفاء من القائمة" : "إظهار في القائمة"}
                        className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${
                          p.visible
                            ? "text-brand hover:bg-brand-soft"
                            : "text-ink/30 hover:text-ink hover:bg-ink/5"
                        }`}
                      >
                        {p.visible ? <Eye size={17} /> : <EyeOff size={17} />}
                      </button>
                      <button
                        onClick={() => setEditing(p)}
                        aria-label={`تعديل ${p.name}`}
                        className="p-2 rounded-lg text-ink/40 hover:text-ink hover:bg-ink/5 transition-colors"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setRowErrorId(null);
                          setConfirmId(p._id);
                        }}
                        aria-label={`حذف ${p.name}`}
                        className="p-2 rounded-lg text-ink/30 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* مودال الإضافة / التعديل */}
      {editing && (
        <div className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center p-0 sm:p-6">
          <div className="absolute inset-0 bg-black/40" onClick={() => setEditing(null)} />
          <div className="relative bg-white w-full sm:max-w-2xl max-h-full sm:max-h-[90vh] overflow-y-auto sm:rounded-2xl shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-white border-b border-ink/10 px-6 py-4">
              <h2 className="font-black text-ink">
                {editing === "new" ? "إضافة منتج جديد" : "تعديل المنتج"}
              </h2>
              <button
                onClick={() => setEditing(null)}
                aria-label="إغلاق"
                className="text-ink/40 hover:text-ink transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <ProductForm
                key={editing === "new" ? "new" : editing._id}
                product={editing === "new" ? null : editing}
                onSaved={handleSaved}
                onCancel={() => setEditing(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}