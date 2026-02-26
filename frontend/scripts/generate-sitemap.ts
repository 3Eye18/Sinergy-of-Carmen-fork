import { writeFileSync } from 'fs';
import { SitemapStream, streamToPromise } from 'sitemap';
import 'dotenv/config';

const SITE_URL = process.env.VITE_SITE_URL;
if (!SITE_URL) {
  console.error('❌ VITE_SITE_URL environment variable must be set');
  process.exit(1);
}
const routes = [
  '/',
  '/md-builder',
  '/identities',
  '/ego',
  '/guides-supports',
  '/mirror-dungeon-pack',
  '/statuses',
  '/about-the-game',
  '/site-team',
  '/site-support',
];

async function generateSitemap() {
  try {
    const smStream = new SitemapStream({ hostname: SITE_URL });

    routes.forEach((path) => {
      smStream.write({
        url: path,
        changefreq: 'weekly',
        priority: path === '/' ? 1.0 : 0.7,
        lastmod: new Date().toISOString(),
      });
    });

    smStream.end();
    const data = await streamToPromise(smStream);

    writeFileSync('frontend/public/sitemap.xml', data.toString());
    console.log(
      '✅ Sitemap generated successfully at frontend/public/sitemap.xml'
    );
  } catch (error) {
    console.error('❌ Error generating sitemap:', error);
    process.exit(1);
  }
}

generateSitemap();
