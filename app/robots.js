import { LIVE, SITE_URL } from '@/content/site';
// Until launch the page itself says noindex, so crawlers must be able to read it.
export default function robots() { return { rules: { userAgent: '*', allow: '/' }, ...(LIVE && { sitemap: `${SITE_URL}/sitemap.xml` }) }; }
