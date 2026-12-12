interface ServicePhoto {
  slug: string;
  width: number;
  height: number;
  alt: string;
  position: string;
  mobilePosition: string;
  credit?: {
    author: string;
    source: string;
    license: string;
    licenseUrl: string;
  };
}

const photos: Record<string, ServicePhoto> = {
  'root-canal': {
    slug: 'root-canal',
    width: 960,
    height: 725,
    alt: 'دستکش آبی که یک رادیوگرافی از دندان و ریشه‌های آن را نگه داشته است',
    position: '57% 84%',
    mobilePosition: '56% 79%',
  },
  veneers: {
    slug: 'veneers',
    width: 960,
    height: 680,
    alt: 'نمای نزدیک دندان‌های جلویی هنگام لبخند',
    position: '53% 34%',
    mobilePosition: '50% 30%',
  },
  biomimetic: {
    slug: 'biomimetic',
    width: 960,
    height: 943,
    alt: 'نمای نزدیک سطح جوندهٔ دندان‌های آسیاب در زمینهٔ آبی',
    position: '50% 62%',
    mobilePosition: '50% 58%',
  },
  implant: {
    slug: 'implant',
    width: 960,
    height: 723,
    alt: 'ماکت شفاف فک با پایه‌های ایمپلنت و روکش‌های دندانی',
    position: '50% 49%',
    mobilePosition: '50% 49%',
    credit: {
      author: 'Tiia Monto',
      source: 'https://commons.wikimedia.org/wiki/File:Dental_implants.jpg',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
  },
  whitening: {
    slug: 'whitening',
    width: 960,
    height: 640,
    alt: 'دست‌های دستکش‌دار در حال آماده‌کردن ژل و ابزار سفید کردن دندان',
    position: '50% 47%',
    mobilePosition: '50% 47%',
    credit: {
      author: 'Jameswasswa',
      source: 'https://commons.wikimedia.org/wiki/File:Preparing_Teeth_Whitening_Materials_for_Dental_Treatment.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
  },
};

export function servicePhoto(id: string): ServicePhoto | undefined {
  return Object.hasOwn(photos, id) ? photos[id] : undefined;
}
