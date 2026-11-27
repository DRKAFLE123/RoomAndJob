import { MetadataRoute } from 'next';
import { MOCK_LISTINGS } from '@/data/mockListings';
import { getListingDetailUrl } from '@/utils/seoUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://roomandjob.com';

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/post`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  const listingRoutes: MetadataRoute.Sitemap = MOCK_LISTINGS.map((listing) => ({
    url: `${baseUrl}${getListingDetailUrl(listing)}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  return [...staticRoutes, ...listingRoutes];
}
