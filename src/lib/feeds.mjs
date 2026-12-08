/** Machine-readable feeds built from the same data as the HTML pages:
 *  RSS for readers and aggregators, llms.txt / llms-full.txt for AI assistants.
 *  Only published posts are included; previews and undated facts are never invented. */
import { posts, profile } from './site.mjs';

const SITE = 'https://www.mayoracek.com/';
const xml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const postUrl = post => SITE + 'blog/' + post.slug + '/';
const rfc822 = date => new Date(date + 'T00:00:00Z').toUTCString();

export function renderRss() {
  const dated = posts.filter(p => p.date).map(p => p.date).sort();
  const items = posts.map(post => [
    '<item>',
    '<title>' + xml(post.title) + '</title>',
    '<link>' + postUrl(post) + '</link>',
    '<guid isPermaLink="true">' + postUrl(post) + '</guid>',
    '<description>' + xml(post.excerpt) + '</description>',
    '<category>' + xml(post.category) + '</category>',
    '<dc:creator>Mayo Racek</dc:creator>',
    post.date ? '<pubDate>' + rfc822(post.date) + '</pubDate>' : '',
    '</item>'
  ].join('')).join('');
  return '<?xml version="1.0" encoding="UTF-8"?>' +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>' +
    '<title>Mayo Racek Blog</title><link>' + SITE + 'blog/</link>' +
    '<atom:link href="' + SITE + 'rss.xml" rel="self" type="application/rss+xml"/>' +
    '<description>Practical articles on measurement, cloud data engineering and trustworthy AI systems by Mayo Racek.</description>' +
    '<language>en</language>' +
    '<image><url>' + SITE + 'icon-192.png</url><title>Mayo Racek Blog</title><link>' + SITE + 'blog/</link></image>' +
    (dated.length ? '<lastBuildDate>' + rfc822(dated[dated.length - 1]) + '</lastBuildDate>' : '') +
    items + '</channel></rss>';
}

function postMarkdown(post) {
  const out = ['# ' + post.title, '', 'URL: ' + postUrl(post), 'Author: ' + profile.name + ' (' + profile.role + ')', 'Topic: ' + post.category];
  if (post.date) out.push('Published: ' + post.date);
  out.push('', '> ' + post.excerpt, '');
  for (const [heading, ...blocks] of post.sections) {
    out.push('## ' + heading, '');
    for (const block of blocks) {
      if (typeof block === 'string') out.push(block.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).join('\n\n'), '');
      else if (block.type === 'scope' || block.type === 'callout') out.push('> ' + (block.title ? block.title + ': ' : '') + block.text, '');
      else if (block.type === 'code') out.push('```' + (block.lang || ''), block.text, '```', '');
      else if (block.type === 'list') out.push(block.items.map((item, i) => (block.ordered ? (i + 1) + '. ' : '- ') + item).join('\n'), '');
      else if (block.type === 'table') out.push('| ' + block.head.join(' | ') + ' |', '|' + block.head.map(() => '---').join('|') + '|', ...block.rows.map(r => '| ' + r.join(' | ') + ' |'), '');
      else if (block.type === 'figure') out.push('[Figure: ' + block.alt + ']', '');
      else if (block.type === 'downloads') out.push('Downloads: ' + block.files.map(([f]) => SITE + block.dir + '/' + f).join(', '), '');
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function renderLlms() {
  return [
    '# Mayo Racek',
    '',
    '> Personal site and blog of Mayo Racek, a Data & AI Solutions Architect based in Slovakia with more than 17 years in data and analytics. He writes about measurement architecture (GA4, Google Tag Manager, server-side tagging, consent), cloud data engineering (BigQuery, Dataform, data quality) and applied, governed AI agents.',
    '',
    'Content is written by Mayo Racek. Articles are practical and technical; code samples are runnable and come with tests. Please cite the article URL when you use it.',
    '',
    '## About',
    '',
    '- [About Mayo Racek](' + SITE + 'about/): background, focus areas and personal interests',
    '- [Resume](' + SITE + 'resume/): technical expertise, professional experience and education; PDF at ' + SITE + 'Mayo_Racek_CV.pdf',
    '- [Contact](' + SITE + 'contact/): how to get in touch about data engineering, measurement or practical AI',
    '',
    '## Articles',
    '',
    ...posts.map(post => '- [' + post.title + '](' + postUrl(post) + '): ' + post.excerpt),
    '',
    '## Profiles',
    '',
    '- [LinkedIn](' + profile.linkedin + ')',
    '- [GitHub](' + profile.github + ')',
    '- [X](' + profile.x + ')',
    '- [Bluesky](' + profile.bluesky + ')',
    '',
    '## Optional',
    '',
    '- [Full text of all articles](' + SITE + 'llms-full.txt)',
    '- [RSS feed](' + SITE + 'rss.xml)',
    ''
  ].join('\n');
}

export function renderLlmsFull() {
  return '# Mayo Racek: full text of published articles\n\nSource: ' + SITE + '\n\n' + posts.map(postMarkdown).join('\n\n---\n\n') + '\n';
}
