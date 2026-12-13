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

const serviceCases: Record<string, ClinicalCase[]> = {
  biomimetic: [{
    id: 'case-2',
    title: 'کیس ۲ · ترمیم دندان ۵',
    photos: toothFive,
  }],
};

export function clinicalCases(serviceId: string): ClinicalCase[] {
  return Object.hasOwn(serviceCases, serviceId) ? serviceCases[serviceId] : [];
}
