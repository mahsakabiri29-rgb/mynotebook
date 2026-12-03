# مستند جامع تحویل و ادامهٔ پروژه — «دفترچهٔ علمی من»

> **هدف این فایل:** ثبت کامل سیر تغییرات، معماری فنی، موجودی محتوا، قوانین ثابت نگارشی/فنی، نحوهٔ اجرا و کارهای باقی‌مانده؛ به‌طوری‌که اگر پروژه در هر برنامه، ویرایشگر یا ابزار هوش مصنوعی دیگری ادامه پیدا کند، همه‌چیز بدون ابهام و آمادهٔ ادامه باشد.
>
> **آخرین به‌روزرسانی:** ۲۰۲۶-۱۲-۰۲

---

## ۱. هویت و مشخصات فنی پروژه

- **عنوان سایت:** دفترچهٔ علمی من (یادداشت‌های شخصی و آموزشی دندانپزشکی)
- **نویسنده:** دکتر مهسا کبیری سامانی (دندانپزشک)
- **زبان و جهت:** فارسی (`fa`)، راست‌به‌چپ (`RTL`)، با حفظ اصطلاحات تخصصی دندانپزشکی به انگلیسی
- **مسیر محلی پروژه:** `C:\تغییر رویه\سایت`
- **مسیر میان‌بر بدون حروف فارسی (Junction):** `C:\daftarche` → اشاره به `C:\تغییر رویه\سایت` (برای سازگاری با ابزارهای ویندوز/اسکریپت‌ها)
- **مخزن GitHub (خصوصی):** `https://github.com/mahsakabiri29-rgb/mynotebook.git` (شاخهٔ `main`)
- **پشتهٔ فنی (Tech Stack):**
  - **فریم‌ورک:** `astro@^5.0.0` (نسخهٔ نصب‌شده `5.18.2`)
  - **فونت:** `vazirmatn@^33.0.3`
  - **افزونه‌های مارک‌داون:** `remark-directive@^4.0.0` + `unist-util-visit@^5.2.0` (برای بلوک‌های سفارشی صداقت علمی)
  - **ابزارهای کمکی:** `adm-zip` (بسته‌بندی نسخهٔ آفلاین)، `pdf-parse`، `pdfjs-dist`، `@napi-rs/canvas` (استخراج و رندر صفحات PDF)

---

## ۲. سیر کامل تغییرات (از ابتدا تا امروز — ۲۹ کامیت)

1. **راه‌اندازی اولیه (`ba53bf8` — ۲۰۲۶-۱۱-۰۶):** ساخت سایت پایه با Astro، پشتیبانی کامل RTL، دو بخش اولیه و ۴ مقالهٔ نمونه.
2. **بازطراحی حول فلسفهٔ «دفترچهٔ علمی» (`489ca51` — ۲۰۲۶-۱۱-۰۸):**
   - تعریف ۴ بخش اصلی، پروفایل نویسنده، پالت رنگی سرمه‌ای، تصاویر با مجوز CC.
   - اضافه شدن **بلوک‌های صداقت علمی** (`remark-blocks.mjs`): `:::evidence`، `:::interpretation`، `:::experience`، `:::hypothesis`.
3. **پروژهٔ ABRZ و اتوماسیون پوشهٔ ورودی (`e3d41db` تا `5c01a6c` — ۲۰۲۶-۱۱-۰۹ تا ۱۱):**
   - افزودن پروژهٔ ABRZ (مقالات Li 2013، Li 2010، Kirihara 2013).
   - ساخت `scripts/watch-inbox.mjs` و `scripts/check-pending.mjs` برای پایش پوشه‌های ورودی و جلوگیری از تکرار.
   - ثبت قانون URL slug و پاک‌سازی فایل‌های تکراری.
4. **بازطراحی روزنامه‌ای، جستجوی کل سایت و انیمیشن‌ها (`c0ddf12` تا `3ab3ba6` — ۲۰۲۶-۱۱-۱۱ تا ۱۳):**
   - تغییر نام `Failsafe` به `Failuresafe`.
   - افزودن جستجوی کل سایت با خروجی JSON (`/search` و `/search.json.js`)، فیلتر بخش، هایلایت و میان‌بر `/`.
   - نوار پیشرفت مطالعه، ۴ نمودار داده‌ای متحرک، ۲ انیمیشن مفهومی، و چیدمان فشردهٔ صفحهٔ اول.
5. **پروژهٔ «الفبای دندانپزشکی ادهزیو» (`3a40d09` تا `095bd39` — ۲۰۲۶-۱۱-۱۵ تا ۲۰):**
   - طراحی پالت اختصاصی، قالب ۱۱بخشی فصل‌ها، و انتشار **فصل ۱** (Alleman & Magne 2012)، **فصل ۲** (Van Meerbeek et al. 2020) و **فصل ۳** (Magne 2005 — IDS).
   - حذف پخش‌کنندهٔ صوتی ماشینی (TTS) با حفظ متن `voiceSummary` برای ضبط صدای واقعی نویسنده.
   - استانداردسازی تصاویر فصل‌ها: نگه داشتن تصویر صفحهٔ عنوان مقاله (`ch01-cover.png` تا `ch03-cover.png`) + نمودارهای آموزشی HTML/CSS و حذف برش‌های شکل‌های داخلی.
   - انتقال «الفبای ادهزیو» از منوی بالا به کارت پروژه‌های بخش دندانپزشکان و نوار پروژه‌های صفحهٔ اول.
   - افزودن ۲ مقالهٔ جدید در بخش «برای همه» (`brushing-after-meals.md` و `caries-without-pain.md`).
6. **نسخهٔ قابل‌حمل آفلاین و راه‌انداز دسکتاپ (`ef00226` تا `e226d30` + اصلاح امروز — ۲۰۲۶-۱۱-۲۰ تا ۲۰۲۶-۱۲-۰۲):**
   - اصلاح `scripts/portable-html.mjs` برای ساخت نسخهٔ آفلاین با لینک مستقیم `index.html` و جستجوی آفلاین.
   - ساخت junction `C:\daftarche` و اسکریپت `scripts/site-desktop.vbs` با قفل ضدتکرار (`.launcher.lock`) و لاگ `.dev-log.txt`.
   - **اصلاح نهایی امروز (v5):** رفع دو خطای VBScript در `scripts/site-desktop.vbs` (عدم short-circuit در `And` برای `args(0)` و `http.Status`) و ساخت یک آیکون تمیز روی دسکتاپ (`دفترچه علمی من.lnk`).

---

## ۳. معماری فایل‌ها و پوشه‌ها

```text
C:\تغییر رویه\سایت\
├── astro.config.mjs            # تنظیمات Astro (site فعلاً http://localhost:4321) + remarkBlocks
├── package.json                # اسکریپت‌ها: dev, build, preview, inbox
├── README.md                   # راهنمای کاربری فارسی
├── PROJECT_HANDOFF.md          # همین فایل (مستند تحویل کامل پروژه)
├── .auto-processed.json        # فهرست فایل‌های منبعی که قبلاً پردازش شده‌اند
├── .materials-state.json       # وضعیت پوشه‌های منابع
├── src/
│   ├── config.ts               # متادیتای سایت، اطلاعات نویسنده، SECTIONS و NOTE_KINDS
│   ├── content.config.ts       # تعریف ۶ کالکشن محتوا (Astro 5 glob loader)
│   ├── lib/
│   │   ├── format.ts           # قالب‌بندی تاریخ و متن
│   │   └── remark-blocks.mjs   # پردازشگر بلوک‌های :::evidence / interpretation / experience / hypothesis
│   ├── components/             # ArticleCard, ArticleView, Header, Footer, SectionIndex
│   ├── layouts/Base.astro      # قالب پایه RTL با فونت Vazirmatn
│   ├── pages/                  # index, about, 404, search, search.json.js و مسیرهای هر کالکشن
│   ├── scripts/search-suggest.ts
│   ├── styles/global.css
│   └── content/                # ۲۲ فایل مارک‌داون در ۶ کالکشن
├── public/
│   ├── favicon.svg
│   └── images/                 # تصاویر عمومی + images/alphabet/ (کاور فصل‌ها و SEMهای CC)
├── scripts/
│   ├── site-desktop.vbs        # راه‌انداز دسکتاپ (v5 — سرور را بالا می‌آورد و مرورگر را باز می‌کند)
│   ├── watch-inbox.mjs         # پایش پوشهٔ inbox
│   ├── check-pending.mjs       # بررسی فایل‌های پردازش‌نشده
│   ├── portable-html.mjs       # تولید نسخهٔ HTML آفلاین
│   ├── render-pdf-pages.mjs    # رندر صفحات PDF به PNG
│   └── crop-fig.mjs            # برش دقیق تصاویر از PDF
├── inbox/                      # پوشهٔ ورودی خودکار (فعلاً خالی)
├── برای دندانپزشکان/           # فایل‌های منبع علمی (PDF/DOCX)
└── برای همه/                   # فایل‌های منبع عمومی
```

---

## ۴. موجودی فعلی محتوا (۲۴ مطلب منتشرشده)

| کالکشن | مسیر URL | تعداد | فایل‌ها |
| --- | --- | :---: | --- |
| `alphabet` | `/alphabet/...` | ۳ | `ch01-deep-caries-removal.md`، `ch02-evolution-adhesive.md`، `ch03-immediate-dentin-sealing.md` |
| `abrz` | `/professionals/abrz/...` | ۴ | `what-is-abrz.md`، `li-2010-functional-monomers.md`، `li-2013-phosphoric-acid-enamel.md`، `fluoride-abrz-summary.md` |
| `failsafe` | `/professionals/failsafe/...` | ۳ | `failsafe-concept.md`، `opdam-2014-longevity.md`، `hofsteenge-2023-extensive-composite.md` |
| `everyone` | `/everyone/...` | ۵ | `bleaching-preparation.md`، `brushing-after-meals.md`، `caries-without-pain.md`، `brushing-guide.md`، `tooth-sensitivity.md` |
| `professionals` | `/professionals/...` | ۳ | `minimal-intervention-notes.md`، `why-this-journal.md` (قالب نمونه)، `saad-2026-intracanal-fracture-resistance.md` (کتابخانه مطالعاتی) |
| `notebook` | `/notebook/...` | ۶ | `why-this-notebook.md`، `lesson-success-vs-survival.md`، `open-question-endodontically-treated-teeth.md`، `abrz-vs-bond-strength.md`، `ids-and-failuresafe-link.md`، `lesson-rubber-dam-isodam.md` |

### قواعد معماری محتوایی (بازآرایی ۲۰۲۶-۱۲-۰۲ — «A Personal Learning Space»)
- صفحهٔ اصلی دو درگاه دارد: «برای همه» و «برای دندانپزشکان» + نوار پروژه‌ها و برچسب‌ها.
- `/professionals` فقط درگاه ورود است (بدون محتوا): **Projects** → `/professionals/projects` (کارت پروژه‌ها + Future Projects) · **Reading Room** → `/professionals/reading-room` (آرشیو مقالات متفرقه؛ هر PDF متفرقهٔ جدید در `برای دندانپزشکان\` این‌جا به‌صورت یادداشت مطالعه منتشر می‌شود) · **Learning Journal** → `/notebook`.
- برچسب‌ها: `/tags` و `/tags/<slug>` با ۶ برچسب اصلی: `Restorative · Adhesive · Endodontics · Implant · Prosthodontics · Periodontology` (تعریف در `CORE_TAGS` در `src/config.ts`).
- کاور مقاله‌های جدید در `public/images/reading-room/` ذخیره می‌شود (قانون کاور: فقط صفحهٔ عنوان).

---

## ۵. قوانین و استانداردهای ثابت پروژه (برای هر ابزار/همکار آینده)

1. **زبان و اصطلاحات:** متن کاملاً فارسی (RTL)، اما اصطلاحات تخصصی دندانپزشکی به انگلیسی دقیق نوشته شوند.
2. **صداقت علمی و عدم جعل:** هیچ داده، عدد، رفرنس یا نقل‌قولی نباید از خود ساخته شود؛ همهٔ ادعاها باید مستند به PDF/منبع واقعی باشد و از بلوک‌های `:::evidence`، `:::interpretation`، `:::experience`، `:::hypothesis` به‌درستی استفاده شود.
3. **قانون تصاویر فصل‌ها:** برای هر فصل/مقاله فقط **کاور صفحهٔ اول مقاله** (`chXX-cover.png`) قرار می‌گیرد. استخراج شکل‌های داخلی مقاله (Figure) **فقط** زمانی انجام می‌شود که کاربر صریحاً شمارهٔ شکل را بخواهد، و پس از برش باید به‌صورت بصری بررسی شود.
4. **نمودارهای فارسی:** برای نمودارها و دیاگرام‌های دارای متن فارسی از **HTML/CSS** استفاده شود، نه SVG (به‌دلیل به‌هم‌ریختگی حروف فارسی در SVG).
5. **صدا (Audio):** از صدای ماشینی (TTS) استفاده نشود؛ نویسنده خودش فایل صوتی را ضبط و ارسال می‌کند.
6. **قالب فصل‌های Alphabet:** از الگوی ۱۱بخشی استاندارد فصل‌های ۱ تا ۳ پیروی شود.
7. **قانون قبل از Commit:** پیش از هر `git commit`، خروجی‌های موقت مثل `dist-html/` و فایل‌های `.zip` (از جمله `daftarche-site-html.zip`) نباید کامیت شوند.

---

## ۶. نحوهٔ اجرا، راه‌انداز دسکتاپ و انتشار

### اجرای روزمره با آیکون دسکتاپ
- روی دسکتاپ یک آیکون به نام **`دفترچه علمی من`** قرار دارد.
- این آیکون `wscript.exe "C:\daftarche\scripts\site-desktop.vbs"` را اجرا می‌کند:
  - اگر سرور روی `http://localhost:4321/` روشن باشد، بلافاصله سایت را در مرورگر باز می‌کند.
  - اگر خاموش باشد، به‌صورت مخفی `npm run dev` را در `C:\daftarche` اجرا می‌کند، تا آماده شدن سرور صبر می‌کند (لاگ در `.dev-log.txt`) و سپس سایت را در مرورگر باز می‌کند.

### اجرای دستی از ترمینال
```bash
cd "C:\تغییر رویه\سایت"
npm run dev       # اجرای سرور محلی روی http://localhost:4321
npm run build     # ساخت نسخهٔ نهایی در پوشهٔ dist/
npm run preview   # پیش‌نمایش نسخهٔ buildشده
```

---

## ۷. کارهای ناتمام و قدم‌های بعدی

- [ ] **ادامهٔ پروژهٔ Alphabet:** افزودن فصل‌های بعدی (فصل ۴ به بعد) با همان قالب ۱۱بخشی.
- [ ] **راستی‌آزمایی فرضیهٔ رابر دم:** مشاهدهٔ مقاومت ایزودم در برابر پریمیر/نیکتون در جلسات بعدی (ثبت در `lesson-rubber-dam-isodam.md`).
- [ ] **انتشار آنلاین (Netlify Drop یا هاست استاتیک):** پوشهٔ `dist/` پس از `npm run build` آمادهٔ آپلود است؛ پس از گرفتن دامنه/آدرس نهایی، مقدار `site` در `astro.config.mjs` باید به آدرس واقعی تغییر کند.
- [ ] **تصمیم دربارهٔ اطلاعات تماس:** کاربر هنوز تصمیم نهایی دربارهٔ نمایش یا مخفی‌کردن اطلاعات تماس در سایت را اعلام نکرده است.
