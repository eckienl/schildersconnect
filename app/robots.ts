import type { MetadataRoute } from 'next';
import { SITE_BASE } from '@/lib/site';

const PRIVATE = ['/account', '/schilder/', '/admin', '/demo', '/factuur', '/api', '/inloggen', '/registreren', '/wachtwoord-vergeten', '/wachtwoord-nieuw', '/klus-geplaatst'];

/** Open for Google, Bing and the AI search engines (ChatGPT, Claude, Perplexity, Gemini); private pages stay closed. */
export default function robots(): MetadataRoute.Robots {
  const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: ai, allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${SITE_BASE}/sitemap.xml`,
    host: SITE_BASE,
  };
}
