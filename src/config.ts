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
    'دفترچهٔ یادگیری شخصی دکتر مهسا کبیری؛ ثبت مقاله‌هایی که می‌خوانم، پرسش‌های بازم، اشتباه‌ها و درس‌هایم — جداکردن شواهد از برداشت شخصی.',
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
      'جواب روشن و بی‌پیچ‌وتاب سؤال‌هایی که ذهن بیشتر ما را درگیر می‌کند؛ از مسواک زدن و حساسیت دندان تا بلیچینگ و پوسیدگی بی‌درد.',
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
      'برای همکارانی که مثل من دوست دارند مقاله بخوانند اما فرصت کافی ندارند؛ خلاصه‌های روان و قابل‌اعتماد، در کنار یادداشت‌ها و تجربه‌های شخصی.',
    description:
      'یادداشت‌ها، خلاصهٔ مطالعات و تجربه‌های بالینی برای دندان‌پزشکان؛ با تفکیک شواهد علمی از برداشت شخصی.',
  },
  failsafe: {
    slug: 'failsafe',
    href: '/professionals/failsafe',
    title: 'Failure Safe Dentistry',
    kicker: 'پروژهٔ پژوهشی: درمانی که خراب نشود، و اگر شد، قابل تعمیر',
    intro:
      'قبول کنیم واقعیت را: هیچ درمانی مادام‌العمر نیست. پس به‌جای آنکه وانمود کنیم درمان ما هرگز خراب نمی‌شود، آن را طوری طراحی می‌کنیم که اگر روزی خراب شد، هنوز دندان بماند؛ تعمیر به‌جای تعویض، حفظ بافت به‌جای تراش بیشتر. این پروژه مقاله‌به‌مقاله ساخته می‌شود و در هر یادداشت، حرفِ مقاله از حرفِ من جدا شده است.',
    description:
      'پروژهٔ پژوهشی Failure Safe Dentistry: طراحی درمان برای شرایط شکست — ترمیم‌پذیری به‌جای تعویض، مقاله‌به‌مقاله.',
  },
  abrz: {
    slug: 'abrz',
    href: '/professionals/abrz',
    title: 'ABRZ',
    kicker: 'پروژهٔ پژوهشی: ناحیهٔ مقاوم به اسید و باز',
    intro:
      'ABRZ مخفف Acid-Base Resistant Zone است؛ لایه‌ای بسیار نازک در مرز ترمیم و دندان که در برابر اسید و باز سرسختی می‌کند و شاید بتواند جلوی پوسیدگی دوباره را بگیرد. این پروژه هم مقاله‌به‌مقاله جلو می‌رود و شواهد از برداشت شخصی جداست.',
    description:
      'پروژهٔ پژوهشی ABRZ: ناحیهٔ مقاوم به اسید و باز در مرز ترمیم‌های ادهزیو؛ از مفهوم تا شواهد.',
  },
  alphabet: {
    slug: 'alphabet',
    href: '/alphabet',
    title: 'Alphabet of Adhesive Dentistry',
    kicker: 'پروژهٔ آموزشی: The Alphabet of Adhesive Dentistry',
    intro:
      'حرف‌به‌حرف و فصل‌به‌فصل، دنیای دندان‌پزشکی ادهزیو را می‌خوانیم؛ از مقاله‌های معتبر تا تصمیم‌های واقعی پشت یونیت.',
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
