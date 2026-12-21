import { getRevues } from '@/lib/revues';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap() {
  const revues = getRevues();

  return [
    { url: `${SITE_URL}/`, priority: 1, changeFrequency: 'daily' },
    { url: `${SITE_URL}/archives/`, priority: 0.6, changeFrequency: 'daily' },
    ...revues.map((r) => ({
      url: `${SITE_URL}/revue/${r.date}/`,
      lastModified: new Date(`${r.date}T12:00:00Z`),
      priority: 0.8,
      changeFrequency: 'yearly',
    })),
  ];
}
