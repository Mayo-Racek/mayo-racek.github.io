import { renderLlms } from '../lib/feeds.mjs';
export function GET() {
  return new Response(renderLlms(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
