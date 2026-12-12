import { SITE } from '../config';

export const siteUrl = (path: string) => new URL(path, import.meta.env.SITE).href;
const { author } = SITE;

// A single author identity for the profile, site, and articles. The practice is a separate entity.
export const writer = {
  '@type': 'Person',
  '@id': siteUrl('/about/#author'),
  url: siteUrl('/about/'),
  name: author.fullName,
  honorificPrefix: author.prefix,
  givenName: author.givenName,
  familyName: author.familyName,
  alternateName: [author.shortName, author.name, author.shortFullName, 'Mahsa Kabiri Samani', 'Dr. Mahsa Kabiri'],
  jobTitle: author.title,
  sameAs: [author.instagramUrl],
};

export const practice = {
  '@type': 'Dentist',
  '@id': siteUrl('/services/#practice'),
  name: `مطب ${author.name}`,
  alternateName: `مطب ${author.shortName}`,
  url: siteUrl('/services/'),
  description: 'مطب دندان‌پزشکی عمومی در شهرکرد',
  telephone: '+98' + author.phone.replace(/^0/, ''),
  address: {
    '@type': 'PostalAddress',
    streetAddress: author.streetAddress,
    addressLocality: author.city,
    addressRegion: 'چهارمحال و بختیاری',
    addressCountry: 'IR',
  },
};

export const profile = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': writer.url,
  url: writer.url,
  name: author.name,
  inLanguage: 'fa-IR',
  mainEntity: {
    ...writer,
    description: `${author.title} در ${author.city} و نویسندهٔ ${SITE.name}`,
    knowsAbout: ['Adhesive Dentistry', 'Biomimetic Dentistry', 'Restorative Dentistry', 'Failure Safe Dentistry'],
    worksAt: practice,
  },
};

export const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': siteUrl('/#website'),
  url: siteUrl('/'),
  name: SITE.name,
  description: SITE.description,
  inLanguage: 'fa-IR',
  author: writer,
  publisher: { '@id': writer['@id'] },
};

interface Entry {
  title: string;
  description: string;
  pubDate: Date;
  updated?: Date;
}

export function articleSchema(data: Entry, pathname: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: data.title,
    description: data.description || undefined,
    datePublished: data.pubDate.toISOString(),
    dateModified: (data.updated ?? data.pubDate).toISOString(),
    inLanguage: 'fa-IR',
    author: writer,
    publisher: { '@id': writer['@id'] },
    mainEntityOfPage: siteUrl(pathname),
  };
}
