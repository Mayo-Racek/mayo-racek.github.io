import { renderLlmsFull } from '../lib/feeds.mjs';
export function GET() {
  return new Response(renderLlmsFull(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
