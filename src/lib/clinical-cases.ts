interface CasePhoto {
  file: string;
  width: number;
  height: number;
  label: string;
  alt: string;
}

interface ClinicalCase {
  id?: string;
  title: string;
  summary?: string;
  photos: CasePhoto[];
}

const toothFive = [
  { file: '/images/services/filling-before.webp', width: 324, height: 432, label: 'قبل از ترمیم', alt: 'نمای نزدیک دندان ۵ پیش از ترمیم' },
  { file: '/images/services/filling-after.webp', width: 324, height: 432, label: 'بعد از ترمیم', alt: 'نمای نزدیک دندان ۵ پس از ترمیم' },
];

export const fillingComparison: ClinicalCase = { title: 'ترمیم دندان ۵، قبل و بعد', photos: toothFive };

function clinicalPhoto(name: string, width: number, height: number, label: string, alt: string): CasePhoto {
  return { file: '/images/services/cases/' + name + '.webp', width, height, label, alt };
}

const serviceCases: Record<string, ClinicalCase[]> = {
  biomimetic: [
    {
      id: 'case-1',
      title: 'کیس ۱ · بازسازی دندان با پوسیدگی عمیق',
      summary: 'بیمار درد و حساسیت به سرما داشت. در بررسی دندان، پوسیدگیِ بسیار نزدیک به پالپ تشخیص داده شد. این دندان با رویکرد بایومیمتیک و بدون نیاز به درمان ریشه بازسازی شد.',
      photos: [
        clinicalPhoto('bio-pulp-during', 619, 800, 'حین درمان', 'نمای نزدیک دندان در حین درمان با رابردم آبی'),
        clinicalPhoto('bio-pulp-after', 351, 234, 'پس از بازسازی', 'نمای نزدیک دندان‌ها پس از بازسازی'),
      ],
    },
    {
      id: 'case-2',
      title: 'کیس ۲ · ترمیم دندان ۵',
      summary: 'دندان ۵ درد داشت و به سرما حساس بود. پوسیدگی بسیار نزدیک به پالپ بود. در این مورد، دندان با رویکرد بایومیمتیک و بدون نیاز به درمان ریشه بازسازی شد.',
      photos: [
        toothFive[0],
        clinicalPhoto('bio-tooth5-during', 454, 506, 'حین درمان', 'نمای نزدیک دندان ۵ در میانهٔ درمان'),
        toothFive[1],
      ],
    },
    {
      id: 'case-3',
      title: 'کیس ۳ · بازسازی دندان آسیاب',
      photos: [
        clinicalPhoto('bio-molar-before', 660, 800, 'نمای ترمیم فلزی', 'دندان آسیاب با ترمیم فلزی و رابردم آبی'),
        clinicalPhoto('bio-molar-after', 559, 800, 'نمای ترمیم هم‌رنگ', 'سطح جوندهٔ دندان آسیاب با ترمیم هم‌رنگ دندان'),
      ],
    },
    {
      id: 'case-4',
      title: 'کیس ۴ · مراحل درمان پوسیدگی عمیق',
      summary: 'در این دندان، گستردگی پوسیدگی پس از برداشت آن مشخص شد. پوسیدگی بیشتر از چیزی بود که پیش از درمان روی سطح دندان دیده می‌شد.',
      photos: [
        clinicalPhoto('bio-details-close', 850, 782, 'قبل از درمان', 'نمای نزدیک سطح جوندهٔ دندان آسیاب قبل از درمان'),
        clinicalPhoto('bio-deep-caries-excavation', 850, 782, 'پس از برداشت پوسیدگی', 'نمای حفرهٔ دندان آسیاب پس از برداشت پوسیدگی و پیش از ترمیم'),
        clinicalPhoto('bio-details-wide', 375, 374, 'بعد از ترمیم', 'نمای سطح جوندهٔ دندان آسیاب پس از ترمیم'),
      ],
    },
  ],
  veneers: [
    {
      id: 'case-1',
      title: 'کیس ۱ · لمینیت دندان‌های جلو',
      photos: [
        clinicalPhoto('laminate-front-before', 710, 298, 'قبل از درمان', 'نمای روبه‌روی دندان‌های جلو پیش از لمینیت'),
        clinicalPhoto('laminate-front-after', 850, 357, 'بعد از درمان', 'نمای روبه‌روی دندان‌های جلو پس از لمینیت'),
        clinicalPhoto('laminate-detail', 850, 381, 'نمای نزدیک دندان‌های جلو', 'نمای نزدیک شکل و بافت دندان‌های جلو پس از لمینیت'),
        clinicalPhoto('laminate-alternate', 850, 382, 'نمای مورب دندان‌های جلو', 'شکل و لبهٔ دندان‌های جلو پس از لمینیت از زاویه‌ای دیگر'),
        clinicalPhoto('laminate-side', 650, 730, 'نمای کنار', 'دندان‌های جلو پس از لمینیت از زاویهٔ کنار'),
      ],
    },
  ],
};

export function clinicalCases(serviceId: string): ClinicalCase[] {
  return Object.hasOwn(serviceCases, serviceId) ? serviceCases[serviceId] : [];
}
