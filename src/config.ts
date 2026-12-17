// ─────────────────────────────────────────────────────────────
//  تنظیمات کلی سایت — نام، نویسنده، بخش‌ها
//  هر تغییری در نام‌ها فقط همین‌جا اعمال می‌شود.
// ─────────────────────────────────────────────────────────────

const givenName = 'مهسا';
const familyName = 'کبیری سامانی';
const fullName = `${givenName} ${familyName}`;
const shortFullName = `${givenName} کبیری`;
const prefix = 'دکتر';
const city = 'شهرکرد';
const streetAddress = 'چهارراه فصیحی، سعدی شرقی، ساختمان لارا، طبقه دوم';

export const SITE = {
  name: 'Dentotalk',
  enTagline: 'A personal learning journal.',
  slogan: 'Learning in progress.',
  manifesto: 'I\u2019m not here to teach. I\u2019m here to keep learning.',
  tagline: 'یادداشت‌های یادگیری یک دندان‌پزشک — برای همه، برای همکاران، برای خودم',
  description:
    'دفترچهٔ یادگیری دکتر مهسا کبیری، با خلاصهٔ مطالعات، پرسش‌های بالینی و یادداشت‌های شخصی.',
  author: {
    givenName, familyName, fullName, shortFullName, prefix,
    name: `${prefix} ${fullName}`,
    shortName: `${prefix} ${shortFullName}`,
    title: 'دندان‌پزشک عمومی',
    interest: 'علاقه‌مند به Adhesive Dentistry',
    instagram: 'dr.mahsakabiri.s',
    instagramUrl: 'https://instagram.com/dr.mahsakabiri.s',
    phone: '09379412904',
    phoneDisplay: '۰۹۳۷ ۹۴۱ ۲۹۰۴',
    phoneHref: 'tel:+989379412904',
    city, streetAddress,
    address: `${city}، ${streetAddress}`,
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
      'پاسخ به سؤال‌های رایج سلامت دهان، از مسواک‌زدن و حساسیت دندان تا سفید کردن دندان‌ها و پوسیدگی بدون درد.',
    description:
      'مطالب سادهٔ سلامت دهان و دندان برای عموم؛ پاسخ سؤال‌های رایج، بدون ترساندن و بدون تبلیغ.',
  },
  professionals: {
    slug: 'professionals',
    href: '/professionals',
    title: 'برای دندانپزشکان',
    enTitle: 'For Dentists',
    kicker: 'پروژه‌ها · مطالعات · دفترچه یادگیری',
    intro:
      'خلاصهٔ مطالعات، پروژه‌های موضوعی و یادداشت‌هایی از تجربه‌های بالینی من.',
    description:
      'یادداشت‌ها، خلاصهٔ مطالعات و تجربه‌های بالینی برای دندان‌پزشکان؛ با تفکیک شواهد علمی از برداشت شخصی.',
  },
  failsafe: {
    slug: 'failsafe',
    href: '/professionals/failsafe',
    title: 'Failure Safe Dentistry',
    kicker: 'پروژهٔ مطالعاتی دربارهٔ حفظ دندان و امکان تعمیر ترمیم',
    intro:
      'چه انتخاب‌هایی به حفظ بافت دندان کمک می‌کنند و امکان تعمیر ترمیم را بیشتر می‌کنند؟ در این پروژه مقاله‌های مرتبط را می‌خوانم و یافته‌های پژوهش را جدا از برداشت خودم ثبت می‌کنم.',
    description:
      'پروژهٔ پژوهشی Failure Safe Dentistry: طراحی درمان برای شرایط شکست — ترمیم‌پذیری به‌جای تعویض، مقاله‌به‌مقاله.',
  },
  abrz: {
    slug: 'abrz',
    href: '/professionals/abrz',
    title: 'ABRZ',
    kicker: 'پروژهٔ پژوهشی: ناحیهٔ مقاوم به اسید و باز',
    intro:
      'ABRZ ناحیه‌ای بسیار نازک در مرز دندان و ترمیم است که در آزمون آزمایشگاهی در برابر اسید و باز مقاوم‌تر دیده می‌شود. در این پروژه بررسی می‌کنم این ناحیه چگونه شکل می‌گیرد و دربارهٔ ارتباطش با پوسیدگی کنار ترمیم چه می‌دانیم.',
    description:
      'پروژهٔ پژوهشی ABRZ: ناحیهٔ مقاوم به اسید و باز در مرز ترمیم‌های ادهزیو؛ از مفهوم تا شواهد.',
  },
  alphabet: {
    slug: 'alphabet',
    href: '/alphabet',
    title: 'Alphabet of Adhesive Dentistry',
    kicker: 'پروژهٔ آموزشی: The Alphabet of Adhesive Dentistry',
    intro:
      'فصل‌های این پروژه به انتخاب ادهزیو، اتصال به مینا و عاج و کاربرد پژوهش‌ها در تصمیم‌های بالینی می‌پردازند.',
    description:
      'پروژهٔ آموزشی Alphabet of Adhesive Dentistry: یادگیری فصل‌به‌فصل دندان‌پزشکی ادهزیو.',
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
