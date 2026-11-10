export async function uploadImage(file) {
  const sign = await fetch("/api/upload/sign", { method: "POST" });
  if (sign.status === 401) throw new Error("UNAUTHORIZED");
  if (!sign.ok) throw new Error("تعذر التوقيع");
  const { signature, timestamp, folder, apiKey, cloudName } = await sign.json();

  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", apiKey);
  fd.append("timestamp", timestamp);
  fd.append("signature", signature);
  fd.append("folder", folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error("فشل رفع الصورة");
  const out = await res.json();
  return { url: out.secure_url, publicId: out.public_id };
}