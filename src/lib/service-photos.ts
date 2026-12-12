interface ServicePhoto {
  slug: string;
  width: number;
  height: number;
  alt: string;
  position: string;
  mobilePosition: string;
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
};

export function servicePhoto(id: string): ServicePhoto | undefined {
  return Object.hasOwn(photos, id) ? photos[id] : undefined;
}
