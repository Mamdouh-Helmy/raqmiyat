// lib/subdomains.js
// منطق الـ subdomains. بيتنادى من أول proxy.js.
// بيرجّع Response لو في توجيه لازم يحصل، أو null لو الطلب يكمّل عادي.
import { NextResponse } from "next/server";
import { ORIGINS, SITE_URL, siteKeyFromHost } from "@/lib/site";

// الصفحة الداخلية اللي بتتعرض على جذر كل subdomain
const PAGES = { security: "/security", software: "/software" };

// مسارات فرعية بتتعرض من جذر الـ subdomain من غير اسم القسم في الرابط:
// security.rqmyat.sa/products/ID  ←(rewrite)←  /security/products/ID
const SUB_PREFIXES = { security: ["/products/"] };

const isSubRoute = (key, path) =>
  SUB_PREFIXES[key]?.some((p) => path.startsWith(p)) ?? false;

// 308 (دائم) في الإنتاج، و307 في التطوير عشان المتصفح ما يكاشيش التحويل عندك
const STATUS = process.env.NODE_ENV === "production" ? 308 : 307;

export function routeSubdomains(req) {
  const { pathname, search } = req.nextUrl;
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const current = siteKeyFromHost(req.headers.get("host") || "");

  // 1) الروابط القديمة/المكررة على أي دومين → الرابط الأساسي على الـ subdomain
  for (const [key, page] of Object.entries(PAGES)) {
    // /security → جذر الـ subdomain
    if (path === page) {
      return NextResponse.redirect(new URL(`/${search}`, ORIGINS[key]), STATUS);
    }
    // /security/products/ID → security.../products/ID
    if (path.startsWith(`${page}/`)) {
      const rest = path.slice(page.length);
      if (isSubRoute(key, rest)) {
        return NextResponse.redirect(new URL(`${rest}${search}`, ORIGINS[key]), STATUS);
      }
    }
  }

  // 2) جوه الـ subdomain
  if (current !== "main") {
    // الجذر: بنعرض صفحة القسم (rewrite = الرابط في المتصفح ما بيتغيرش)
    if (path === "/") {
      return NextResponse.rewrite(new URL(PAGES[current], req.url));
    }
    // صفحات القسم الفرعية (منتجات...) بتتعرض من نفس الـ subdomain
    if (isSubRoute(current, path)) {
      return NextResponse.rewrite(
        new URL(`${PAGES[current]}${path}${search}`, req.url)
      );
    }
    // أي صفحة تانية (/blog, /works, /admin...) تخص الموقع الرئيسي
    return NextResponse.redirect(new URL(`${pathname}${search}`, SITE_URL), STATUS);
  }

  return null;
}