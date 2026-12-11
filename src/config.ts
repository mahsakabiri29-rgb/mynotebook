// ─────────────────────────────────────────────────────────────
//  تنظیمات کلی سایت — نام، نویسنده، بخش‌ها
//  هر تغییری در نام‌ها فقط همین‌جا اعمال می‌شود.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: 'Dentotalk',
  enTagline: 'A personal learning journal.',
  slogan: 'Learning in progress.',
  manifesto: 'I\u2019m not here to teach. I\u2019m here to keep learning.',
  tagline: 'یادداشت‌های یادگیری یک دندان‌پزشک — برای همه، برای همکاران، برای خودم',
  description:
    'دفترچهٔ یادگیری شخصی دکتر مهسا کبیری؛ ثبت مقاله‌هایی که می‌خوانم، پرسش‌های بازم، اشتباه‌ها و درس‌هایم — جداکردن شواهد از برداشت شخصی.',
  author: {
    name: 'دکتر مهسا کبیری سامانی',
    title: 'دندان‌پزشک عمومی',
    interest: 'علاقه‌مند به Adhesive Dentistry',
    instagram: 'dr.mahsakabiri.s',
    instagramUrl: 'https://instagram.com/dr.mahsakabiri.s',
    phone: '09379412904',
    phoneDisplay: '۰۹۳۷ ۹۴۱ ۲۹۰۴',
    phoneHref: 'tel:+989379412904',
    address: 'شهرکرد، چهارراه فصیحی، سعدی شرقی، ساختمان لارا، طبقه دوم',
  },
};

export const SECTIONS = {
  everyone: {
    slug: 'everyone',
    href: '/everyone',
    title: 'برای همه',
    enTitle: 'For Everyone',
    kicker: 'سلامت دهان، به زبان ساده',
    intro:
      'مطالب مرتبط با سلامت دهان و دندان، مراقبت‌های روزمره و آشنایی با درمان‌های دندانپزشکی.',
    description:
      'مطالب مرتبط با سلامت دهان و دندان، مراقبت‌های روزمره و آشنایی با درمان‌های دندانپزشکی.',
  },
  professionals: {
    slug: 'professionals',
    href: '/professionals',
    title: 'برای دندانپزشکان',
    enTitle: 'For Dentists',
    kicker: 'پروژه‌ها · کتابخانه مطالعاتی · دفترچه یادگیری',
    intro:
      'یادداشت‌ها، مطالعات، منابع علمی و تجربه‌های بالینی در مسیر یادگیری و توسعه حرفه‌ای.',
    description:
      'یادداشت‌ها، مطالعات، منابع علمی و تجربه‌های بالینی در مسیر یادگیری و توسعه حرفه‌ای.',
  },
  failsafe: {
    slug: 'failsafe',
    href: '/professionals/failsafe',
    title: 'Failure Safe Dentistry',
    kicker: 'پروژهٔ پژوهشی: برنامه‌ریزی برای شکست درمان',
    intro:
      'ایدهٔ مرکزی: هیچ درمانی مادام‌العمر نیست. پس باید درمان را طوری طراحی کنیم که اگر شکست خورد، هنوز بتوان دندان را نگه داشت — تعمیر به‌جای تعویض، حفظ ساختار دندان به‌جای تراش بیشتر. این پروژه با مطالعهٔ ادبیات، مقاله‌به‌مقاله ساخته می‌شود؛ شواهد از برداشت شخصی جداست.',
    description:
      'پروژهٔ پژوهشی Failure Safe Dentistry: برنامه‌ریزی برای شکست درمان و درمان‌های ترمیم‌پذیر، مقاله‌به‌مقاله.',
  },
  abrz: {
    slug: 'abrz',
    href: '/professionals/abrz',
    title: 'ABRZ',
    kicker: 'پروژهٔ پژوهشی: ناحیهٔ مقاوم به اسید-باز',
    intro:
      'ABRZ مخفف Acid-Base Resistant Zone است: لایه‌ای در سطح چسبندگی ترمیم به دندان که در برابر چالش اسید و باز مقاومت می‌کند و ممکن است در پیشگیری از پوسیدگی ثانویه نقش داشته باشد. این پروژه با مطالعهٔ مقاله‌های این مفهوم، مقاله‌به‌مقاله ساخته می‌شود؛ شواهد از برداشت شخصی جداست.',
    description:
      'پروژهٔ پژوهشی ABRZ: ناحیهٔ مقاوم به اسید-باز در سطح چسبندگی ترمیم‌های چسبنده.',
  },
  alphabet: {
    slug: 'alphabet',
    href: '/alphabet',
    title: 'Alphabet of Adhesive Dentistry',
    kicker: 'پروژهٔ آموزشی: The Alphabet of Adhesive Dentistry',
    intro:
      'مسیر یادگیری مستمر در Adhesive Dentistry: مطالعهٔ مقاله‌های معتبر، تحلیل انتقادی شواهد و پیوند دادن آن‌ها با تصمیم‌های بالینی — فصل‌به‌فصل.',
    description:
      'پروژهٔ آموزشی Alphabet of Adhesive Dentistry: مسیر یادگیری فصل‌به‌فصل در Adhesive Dentistry.',
  },
} as const;

export type SectionKey = keyof typeof SECTIONS;

// ── برچسب‌های اصلی برای پیوند مطالب مرتبط در بخش‌های مختلف ──
export const CORE_TAGS = [
  { slug: 'restorative', label: 'Restorative', fa: 'ترمیمی' },
  { slug: 'adhesive', label: 'Adhesive', fa: 'ادهزیو' },
  { slug: 'endodontics', label: 'Endodontics', fa: 'درمان ریشه' },
  { slug: 'implant', label: 'Implant', fa: 'ایمپلنت' },
  { slug: 'prosthodontics', label: 'Prosthodontics', fa: 'پروتز' },
  { slug: 'periodontology', label: 'Periodontology', fa: 'پریودنتولوژی' },
] as const;

// ── انواع یادداشت در «دفترچهٔ یادگیری» ──
export const NOTE_KINDS = {
  'reading-note': 'یادداشت مقاله',
  question: 'پرسش باز',
  lesson: 'اشتباه و درس',
  reflection: 'تأمل',
  idea: 'ایدهٔ خام',
  article: 'نوشته',
} as const;

export type NoteKind = keyof typeof NOTE_KINDS;
