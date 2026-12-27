/** Release gates for the blog-first portfolio. Does not change data-layer v1.1.0. */
import fs from 'node:fs';
import path from 'node:path';
import { posts, articlePreviews } from '../src/lib/site.mjs';
const dist=path.resolve('dist');
const errors=[];
const read=(file)=>fs.readFileSync(file,'utf8');
const must=(html,needle,label)=>{if(!html.includes(needle))errors.push('Missing '+label+': '+needle)};
const absent=(html,needle,label)=>{if(html.includes(needle))errors.push('Unexpected '+label+': '+needle)};
const routes=['','blog/','about/','resume/','contact/',...posts.map(p=>'blog/'+p.slug+'/')];
const pages=new Map();
for(const route of routes){
 const file=path.join(dist,route,'index.html');
 if(!fs.existsSync(file)){errors.push('Page missing: /'+route);continue}
 const html=read(file);
 pages.set(route,html);
 if((html.match(/<h1(?:\s|>)/g)||[]).length!==1)errors.push('Expected exactly one H1 at /'+route);
 if((html.match(/"event":"pageViewed"/g)||[]).length!==1)errors.push('Exactly one initial pageViewed at /'+route);
 must(html,'"schemaVersion":"1.1.0"','Unchanged first-party event schema');
 must(html,'type="application/ld+json"','Structured data');
 must(html,'href="https://www.mayoracek.com/','Canonical URL');
 must(html,'site-analytics.js','First-party data layer script');
 must(html,'interactive.js','Interactive layer script');
 must(html,'xray.js','X-ray data layer viewer');
 must(html,'interactive.css','Interactive layer stylesheet');
 absent(html,'/services/','Sales/service link');
 if(/href=["'](?:https?:\/\/(?:www\.)?mayoracek\.com)?\/projects\//i.test(html))errors.push('Unexpected unfinished work link');
 absent(html,'/lab/aria/','Unfinished lab link');
 absent(html,'lifecycle.js','Unused lifecycle JavaScript');
 if(/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}/.test(html))
   errors.push('Potential secret in /'+route);
}
const page=(route)=>pages.get(route)||'';
const home=page('');
const blog=page('blog/');
const post=page('blog/'+posts[0].slug+'/');
const about=page('about/');
const resume=page('resume/');
const contact=page('contact/');
must(home,'Engineering data','Specific engineering headline');
must(home,'AI-driven world.','Approved positioning');
must(home,'MEASUREMENT ARCHITECTURE','Measurement focus');
must(home,'APPLIED AI SOLUTIONS','Applied AI focus');
must(home,'17+ years in data and analytics.','Concise experience statement');
absent(home,'6 years supporting a Fortune 200 organization','Enterprise detail now belongs on About');
must(home,'I write about the technologies, challenges and engineering principles behind them.','Specific blog purpose');
must(home,'Read my blog','Primary blog CTA');
must(home,'About me','Secondary about CTA');
must(home,'heroReadBlog','Stable blog CTA action ID');
must(home,'heroAboutMe','About CTA action ID');
const readingLinks=home.match(/<ul class="footer-writing">([\s\S]*?)<\/ul>/)?.[1]||'';
for(const entry of posts.slice(0,4))must(readingLinks,'/blog/'+entry.slug+'/','Footer reading link');
absent(home,'footer-reading-empty','No empty reading list');
must(home,'id="latest-writing-title">Blog</h2>','Blog headline');
for(const html of [home,blog, ...posts.map(p=>page('blog/'+p.slug+'/'))]){
 absent(html,'Verified Analytics','Series label');
 absent(html,'class="blog-article-category"','Category above title');
 absent(html,'class="post-topline"','Labels above cards');
}
absent(home,'Ideas and lessons from data engineering','Redundant blog subtitle removed');
absent(home,'<span class="kicker">THE BLOG</span>','Redundant blog eyebrow removed');
must(home,'class="brand-icon"','Visible brand icon');
if(posts.length+articlePreviews.length>3)must(home,'homeAllArticles','Full blog link');
if((home.match(/class="post-card post-preview"/g)||[]).length!==Math.min(articlePreviews.length,Math.max(0,3-posts.length)))errors.push('Incorrect homepage preview count');
if((blog.match(/class="post-card post-preview"/g)||[]).length!==articlePreviews.length)errors.push('Incorrect non-published preview count');
if((blog.match(/data-nosnippet/g)||[]).length!==articlePreviews.length)errors.push('Previews must be excluded from snippets');
if((blog.match(/data-track-event="articleSelected"/g)||[]).length!==posts.length)errors.push('Only real articles may be selected');
must(blog,'"@type":"CollectionPage"','Blog collection schema');
const schemaNodes=(html)=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[]);
try{
 const nodes=schemaNodes(blog);
 const itemList=nodes.find(n=>n['@type']==='CollectionPage')?.mainEntity?.itemListElement||[];
 const expected=posts.map(p=>'https://www.mayoracek.com/blog/'+p.slug+'/');
 if(JSON.stringify(itemList.map(n=>n.url))!==JSON.stringify(expected))errors.push('Collection schema contains missing or non-published articles');
 for(const p of posts){
  const route='blog/'+p.slug+'/';
  const article=schemaNodes(page(route)).find(n=>n['@type']==='BlogPosting');
  if(!article||article.headline!==p.title||article.mainEntityOfPage!=='https://www.mayoracek.com/'+route)errors.push('Article schema does not match visible content: '+route);
 }
 for(const [route,html] of pages){
  const canon='<link rel="canonical" href="https://www.mayoracek.com/'+route+'"';
  must(html,canon,'Exact canonical '+route);
  if(!schemaNodes(html).some(n=>n['@type']==='Person'&&n.sameAs.includes('https://bsky.app/profile/mayoracek.bsky.social')))errors.push('Missing consistent author identity: '+route);
 }
}catch(error){errors.push('Structured data validation failed: '+error.message)}
const sitemapFiles=fs.readdirSync(dist).filter(n=>/^sitemap.*\.xml$/.test(n));
const sitemapXml=sitemapFiles.map(n=>read(path.join(dist,n))).join('\n');
for(const route of routes)must(sitemapXml,'<loc>https://www.mayoracek.com/'+route+'</loc>','Published route in sitemap');
for(const preview of articlePreviews)absent(sitemapXml,preview.title,'Preview not published');
must(read(path.join(dist,'robots.txt')),'Sitemap: https://www.mayoracek.com/sitemap-index.xml','Sitemap discovery');
absent(home,'status-label','Duplicate article card status removed');
must(home,posts[0].slug,'Latest published article on the homepage');
must(home,'fetchpriority="high"','Hero portrait image priority');
must(home,'rel="preload" as="image"','Portrait preload');
must(home,'favicon.svg?v=3','Updated brand-aligned favicon');
const favicon=path.join(dist,'favicon.svg');
if(fs.existsSync(favicon)){const image=read(favicon);must(image,'North Star','Personal north-star favicon');must(image,'#E4C8A0','Favicon matches champagne brand color');absent(image,'M14 44C23','Retired straight-line favicon');} else errors.push('Missing favicon SVG');
must(home,'name="theme-color" content="#191B1F"','Charcoal browser theme');
absent(home,'Explore Services','Outdated sales action');
absent(home,'Full Data Lifecycle','Redundant diagram');
absent(home,'data-life-step','Removed lifecycle');
absent(home,'contact-band','Removed homepage sales CTA');
for(const needle of ['>Blog</a>','>About</a>','>Contact</a>'])must(home,needle,'Small navigation');
absent(home,'>Services</a>','Removed navigation');
if(home.indexOf('>About</a>')>home.indexOf('>Blog</a>'))errors.push('About must precede Blog');
must(blog,'<h1>Blog</h1>','Short blog heading');
absent(blog,'Real engineering questions, design decisions','Redundant blog introduction removed');
must(blog,'post-card','Blog article card');
absent(blog,'contact-band','Removed blog sales CTA');
must(post,'By <strong>Mayo Racek</strong>','Author attribution');
must(post,'class="blog-article"','Semantic long-form article');
must(post,'class="blog-article-header"','Editorial article header');
must(post,'class="blog-article-content"','Article reading column');
must(post,'class="blog-article-deck"','Article summary');
if((post.match(/class="blog-article-section"/g)||[]).length!==posts[0].sections.length)errors.push('Expected all expected article sections');
if((post.match(/<section class="blog-article-section"[^>]*><h2/g)||[]).length!==posts[0].sections.length)errors.push('Article must have all descriptive H2 headings');
if((post.match(/<p>/g)||[]).length<12)errors.push('Article paragraphs have not been separated for readability');
absent(post,'SECTION 0','Unnecessary numbered section labels removed');
absent(post,'FIELD NOTE','Redundant article type label removed');
absent(post,'class="tiny-number"','Legacy article numbering markup removed');
for(const [heading] of posts[0].sections)must(post,heading,'Meaningful editorial heading');
must(post,'"@type":"BlogPosting"','BlogPosting JSON-LD');
must(post,'"@type":"BreadcrumbList"','Article breadcrumb JSON-LD');
must(post,'Turn the query into a Dataform workflow','Real full-length article');
absent(post,'contact-band','Removed article sales CTA');
must(about,'father of three','Human About Me');
for(const html of [home,blog,about,...posts.map(p=>page('blog/'+p.slug+'/'))]){
 if(/football|statsbomb|\bscout\b/i.test(html))errors.push('Unexpected sports content in published pages');
}
must(about,'astronomy','Personal astronomy interest');
must(about,'Fortune 200','Enterprise experience in About');
if((about.match(/class="about-story-row"/g)||[]).length!==4)errors.push('Expected four alternating About chapters');
must(about,'Family life','Family chapter heading');
must(about,'A curious mind','Curiosity chapter heading');
absent(about,'class="about-story-index"','Redundant About numbering');
must(about,'What I do','Direct professional heading');
must(about,'Download My CV','About PDF link');
must(about,'"@type":"ProfilePage"','About structured identity');
must(resume,'Download Resume (PDF)','CV download');
must(resume,'career-timeline','Experience timeline');
must(resume,'resumeDownloadClicked','Download intent tracking');
must(contact,'id="project-brief"','Contact form');
must(contact,'class="contact-focus"','Compact contact section');
must(contact,'id="contact-title"','Accessible contact heading');
must(contact,'Get in <em>touch.</em>','Short contact message');
absent(contact,'contact-hero','No duplicate contact banner');
absent(contact,'page-hero','No contact banner');
must(contact,'What is your message about?','Plain language subject field');
must(contact,'Your message</label>','Plain language message field');
must(contact,'General question','General enquiry topic');
must(contact,'value="other"','Flexible Other selection');
must(contact,'Send Message','Single contact action');
absent(contact,'Copy Message','Removed clipboard action');
absent(contact,'id="copy-brief"','Removed unused clipboard control');
must(contact,'You must press Send there','Honest email-app handoff');
must(contact,'contact-network-links','Social links');
for(const href of ['contactLinkedIn','contactGithub','contactX','contactBluesky'])must(contact,href,'Social network intent marker');
absent(contact,'formSubmitted','No false server submission');
const blocked=['services/','services/measurement-architecture/','services/cloud-data-products/',
  'services/applied-ai-systems/','projects/','lab/aria/','start/'];
for(const route of blocked)if(fs.existsSync(path.join(dist,route,'index.html')))
  errors.push('Retired public route still generated: /'+route);
const cv=path.join(dist,'Mayo_Racek_CV.pdf');
if(!fs.existsSync(cv))errors.push('CV PDF missing');
else{
 const buffer=fs.readFileSync(cv);
 if(buffer.subarray(0,5).toString()!=='%PDF-'||buffer.length<12000)errors.push('Public CV PDF invalid');
 if(/\+421|Philip Morris|Merkle/.test(buffer.toString('latin1')))errors.push('Potential sensitive CV content');
}
const css=path.join(dist,'styles.css');
if(!fs.existsSync(css))errors.push('Stylesheet missing');
else for(const needle of ['.hero-grid','.home-writing','.post-card','.about-human','.resume-v2-hero','.enquiry-card','.contact-focus-grid','.skip-link'])
  must(read(css),needle,'Blog layout CSS');
for(const [route,html] of pages){
 for(const m of html.matchAll(/\bhref="(\/[^"#?]*)"/g)){
  const target=m[1];
  if(target==='/'||target.startsWith('//'))continue;
  const file=path.join(dist,target.endsWith('/')?target.slice(1)+'index.html':target.slice(1));
  if(!fs.existsSync(file))errors.push('Broken local link from /'+route+': '+target);
 }
}
const jsFiles=['site-analytics.js','intake.js','interactive.js','xray.js'];
for(const filename of jsFiles){
 const file=path.join(dist,filename);
 if(!fs.existsSync(file)){errors.push('Missing '+filename);continue}
 const js=read(file);
 if(/fetch\s*\(|localStorage|sessionStorage|sendBeacon|XMLHttpRequest|document\.cookie\s*=/.test(js))
   errors.push('Unexpected network/storage in '+filename);
}
const analytics=fs.existsSync(path.join(dist,'site-analytics.js'))?read(path.join(dist,'site-analytics.js')):'';
const supported=['navigationClicked','navigationMenuOpened','ctaClicked','serviceSelected','articleSelected',
 'labProjectSelected','contentLinkClicked','socialLinkClicked','contactMethodSelected','projectBriefStarted',
 'projectBriefNeedSelected','projectBriefEmailPrepared','projectBriefCopied','lifecycleStepSelected',
 'resumeDownloadClicked'];
for(const event of supported)must(analytics,"'"+event+"'","Unchanged supported data-layer event");
must(analytics,"eventName === 'socialLinkClicked'",'Contact social event classification');
must(analytics,"const schemaVersion = '1.1.0'","Schema version");
for(const value of ['activityByEvent','activityByActionId','describeActivity','chooseContactTopic','prepareContactEmail','readBlog'])must(analytics,value,'Human-readable activity');
must(home,'"activity":{"name":"viewPage","category":"navigation","status":"observed"}','Page view activity metadata');
const intake=fs.existsSync(path.join(dist,'intake.js'))?read(path.join(dist,'intake.js')):'';
must(intake,'projectBriefEmailPrepared','Email intent only');
absent(intake,"getElementById('copy-brief')",'Retired clipboard handler');
must(intake,'projectBriefEmailPrepared','Mailto-only intent');
const interactiveCss=path.join(dist,'interactive.css');
if(!fs.existsSync(interactiveCss))errors.push('Interactive stylesheet missing');
else for(const needle of ['prefers-reduced-motion','.xray-panel','.code-block','.article-toc'])must(read(interactiveCss),needle,'Interactive layer CSS');
absent(blog,'class="blog-filter"','Keep all four parts together');
must(analytics,'function describe(link)','Read-only X-ray link description');
const order=['verified-analytics-from-event-to-metric','verified-analytics-practical-lab','verified-analytics-evidence-backed-ai','verified-analytics-governance-security'];
if(posts.length!==4||articlePreviews.length)errors.push('Expected only the four blog articles');
for(const [index,slug] of order.entries()){
 const entry=posts[index];
 if(entry.slug!==slug || !entry.category || /[—–]/.test(entry.title))errors.push('Blog order '+slug);
 for(const listing of [home,blog])must(listing,'<h3>'+entry.title+'</h3></a>','Title link '+slug);
 const html=page('blog/'+slug+'/');
 must(html,'class="code-block"','Highlighted code blocks '+slug);
 must(html,'class="article-toc"','Table of contents '+slug);
 absent(html,'class="article-series"','Series navigation '+slug);
 absent(html,'class="footer-writing"','Article list in post '+slug);
 must(html,'class="article-figure"','Figures '+slug);
 absent(html,'<pre style=','Inline-styled code blocks '+slug);
 absent(html,' min read','Read-time label '+slug);
 absent(html,'youtu','Video references '+slug);
 for(const m of html.matchAll(/<img src="\/(images\/articles\/[^"]+)"/g))if(!fs.existsSync(path.join(dist,m[1])))errors.push('Missing article image '+m[1]);
 for(const m of html.matchAll(/href="\/(downloads\/[^"]+)"/g))if(!fs.existsSync(path.join(dist,m[1])))errors.push('Missing download '+m[1]);
}
must(read(path.join(dist,'blog/verified-analytics-ga4-lab/index.html')),'url=/blog/'+order[0]+'/','Old GA4 lab opens Part 1');
must(read(path.join(dist,'blog/verified-analytics-tracing-observability/index.html')),'url=/blog/'+order[3]+'/','Tracing opens Part 4');
for(const [i,needle] of ['weekend.sql','verified.sql','pipeline.py','trace_turn.sql'].entries())must(page('blog/'+order[i]+'/'),needle,'Practice step '+(i+1));
const retired=read(path.join(dist,'blog/agentic-core-building-a-reliable-agent-harness/index.html'));
must(retired,'url=/blog/verified-analytics-evidence-backed-ai/','Retired article redirects');
must(retired,'noindex','Retired article not indexed');
absent(sitemapXml,'agentic-core-building','Retired article not in sitemap');
// SEO / GEO: one doctype, large social previews that exist, feeds and app metadata.
for(const [route,html] of pages){
 if((html.match(/<!doctype html>/gi)||[]).length!==1)errors.push('Exactly one doctype required: '+route);
 const og=html.match(/<meta property="og:image" content="https:\/\/www\.mayoracek\.com\/([^"]+)"/);
 if(!og||!fs.existsSync(path.join(dist,og[1])))errors.push('Missing social preview image: '+route);
 must(html,'name="twitter:card" content="summary_large_image"','Large social card '+route);
 must(html,'max-image-preview:large','Large image previews allowed '+route);
 must(html,'rel="alternate" type="application/rss+xml"','RSS discovery '+route);
 must(html,'rel="manifest"','Web app manifest '+route);
 must(html,'rel="me" href="https://github.com/Mayo-Racek"','Identity links '+route);
 const nodes=schemaNodes(html);
 if(!nodes.some(n=>n['@type']==='WebSite'))errors.push('WebSite node missing: '+route);
 if(route&&!nodes.some(n=>n['@type']==='BreadcrumbList'))errors.push('Breadcrumbs missing: '+route);
 const person=nodes.find(n=>n['@type']==='Person');
 if(!person||!person.image||!person.description)errors.push('Person entity incomplete: '+route);
}
for(const feed of ['rss.xml','llms.txt','llms-full.txt','site.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'])if(!fs.existsSync(path.join(dist,feed)))errors.push('Missing '+feed);
if(fs.existsSync(path.join(dist,'rss.xml'))){const rss=read(path.join(dist,'rss.xml'));for(const p of posts)must(rss,'<link>https://www.mayoracek.com/blog/'+p.slug+'/</link>','RSS item');for(const preview of articlePreviews)absent(rss,preview.title,'Preview not in RSS');}
if(fs.existsSync(path.join(dist,'llms.txt'))){const llms=read(path.join(dist,'llms.txt'));for(const p of posts)must(llms,'https://www.mayoracek.com/blog/'+p.slug+'/','llms.txt article');for(const preview of articlePreviews)absent(llms,preview.title,'Preview not in llms.txt');}
if(fs.existsSync(path.join(dist,'llms-full.txt'))){const full=read(path.join(dist,'llms-full.txt'));for(const p of posts)must(full,'# '+p.title,'llms-full.txt article');}
for(const p of posts.filter(p=>p.date))must(sitemapXml,'<loc>https://www.mayoracek.com/blog/'+p.slug+'/</loc><lastmod>'+p.date,'Sitemap lastmod');
// Measurement stays off until the collector is live; when on, it must be consent-gated.
const measurementOn=process.env.MR_MEASUREMENT==='on';
for(const [route,html] of pages){
 if(!measurementOn){absent(html,'consent.js','Consent banner while measurement is off '+route);absent(html,'aether.js','aether.js while measurement is off '+route);absent(html,"gtag('consent'",'Consent bootstrap while measurement is off '+route);}
 else{must(html,"gtag('consent','default'",'Consent Mode default '+route);if(html.indexOf("gtag('consent','default'")>html.indexOf('"event":"pageViewed"'))errors.push('Consent default must precede the page view: '+route);must(html,'aether.js','aether.js '+route);must(html,'data-consent-open','Cookie settings link '+route);}
}
for(const file of ['consent.js','aether.js'])if(!fs.existsSync(path.join(dist,file)))errors.push('Missing '+file);
const consentJs=read(path.join(dist,'consent.js')),aetherJs=read(path.join(dist,'aether.js'));
for(const m of consentJs.matchAll(/document\.cookie\s*=\s*([A-Za-z_'"]+)/g))if(m[1]!=='COOKIE')errors.push('consent.js may only write the mr_consent cookie');
if(/localStorage|sessionStorage|sendBeacon|fetch\s*\(|XMLHttpRequest/.test(consentJs))errors.push('consent.js must not send data or use web storage');
for(const needle of ["includes('C0002')","window.addEventListener('mrconsentchange'","writeCookie(AID, '', 0)","if (!ENDPOINT) return"])must(aetherJs,needle,'aether.js consent gate');
if(/localStorage|sessionStorage|XMLHttpRequest/.test(aetherJs))errors.push('aether.js must not use web storage or XHR');
for(const group of ['C0002','C0003','C0004'])must(consentJs,group,'Consent group mapping');
for(const signal of ['analytics_storage','ad_user_data','ad_personalization','functionality_storage'])must(consentJs,signal,'Consent Mode v2 signal');
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
else console.log('Blog release passed:',pages.size,'routes, unchanged data-layer contract, author identity, privacy, CV, and internal links.');

