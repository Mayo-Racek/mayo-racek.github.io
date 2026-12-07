import { renderRss } from '../lib/feeds.mjs';
export function GET() {
  return new Response(renderRss(), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
