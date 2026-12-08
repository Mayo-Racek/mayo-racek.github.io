import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwind from "@astrojs/tailwind";
import { posts, retiredPosts } from "./src/lib/site.mjs";

// Real modification dates only: posts without a date get no lastmod.
const lastmodByPath = Object.fromEntries(posts.filter((p) => p.date).map((p) => [`/blog/${p.slug}/`, p.date]));
const newestPost = posts.map((p) => p.date).filter(Boolean).sort().pop();

export default defineConfig({
  site: "https://www.mayoracek.com",
  integrations: [mdx(), sitemap({
    filter: (page) => {
      const pathname = new URL(page).pathname;
      return !pathname.startsWith('/services/') &&
        !pathname.startsWith('/projects/') &&
        !pathname.startsWith('/lab/') &&
        pathname !== '/start/' && pathname !== '/404/' &&
        !Object.keys(retiredPosts).some((slug) => pathname === `/blog/${slug}/`);
    },
    serialize(item) {
      const pathname = new URL(item.url).pathname;
      const lastmod = lastmodByPath[pathname] || (pathname === '/blog/' ? newestPost : undefined);
      return lastmod ? { ...item, lastmod: new Date(lastmod + 'T00:00:00Z').toISOString() } : item;
    }
  }), tailwind()],
});
