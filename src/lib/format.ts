// ─────────────────────────────────────────────────────────────
//  ابزارهای نمایش تاریخ و اعداد فارسی
//  (از قابلیت‌های خود جاوااسکریپت استفاده می‌کنیم؛ کتابخانهٔ اضافه لازم نیست)
// ─────────────────────────────────────────────────────────────

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** تبدیل ارقام لاتین به ارقام فارسی: 7 → ۷ */
export function toFa(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** نمایش تاریخ به شکل «۱۵ آبان ۱۴۰۵» — تقویم هجری شمسی، داخلی و بدون کتابخانه */
export function faDate(date: Date): string {
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/** سال جاری به عدد فارسی، برای پاورقی «© ۱۴۰۵» */
export function faYear(date = new Date()): string {
  return new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(date);
}

/** جداسازی عنوان‌های دوپارهٔ «عنوان اصلی مقاله — پرسش فارسی».
 *  اگر عنوان با این الگو نخواند، null برمی‌گرداند تا نمایش عادی بماند. */
export function splitDualTitle(title: string): { en: string; fa: string } | null {
  const dash = title.lastIndexOf(' — ');
  if (dash === -1) return null;
  const en = title.slice(0, dash).trim();
  const fa = title.slice(dash + 3).trim();
  // تکهٔ اول باید با حروف لاتین شروع شود تا این الگو شکل بگیرد
  return /^[\x20-\x7E]/.test(en) ? { en, fa } : null;
}

/** عنوان کوتاه برای جاهای تنگ (تیکر، جستجو): اگر عنوان دوپاره است فقط پرسش فارسی */
export function shortTitle(title: string): string {
  return splitDualTitle(title)?.fa ?? title;
}

/** تخمین زمان مطالعه بر حسب دقیقه (با فرض ~۱۹۰ کلمه در دقیقه برای متون فارسی) */
export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 190));
}
