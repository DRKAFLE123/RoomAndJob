import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/dashboard', '/wallet', '/api/auth/'],
    },
    sitemap: 'https://roomandjob.com/sitemap.xml',
  };
}
