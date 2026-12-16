import { seriesPosts } from './articles.mjs';
/** Mayo Racek site content and HTML renderers.
 *  Single source of truth: edit the service, project and article arrays below.
 *  No published outcomes, client names, testimonials or invented dates.
 */
export const profile = {
  name: 'Mayo Racek',
  role: 'Data & AI Solutions Architect',
  location: 'Slovakia · Working remotely with international teams',
  linkedin: 'https://sk.linkedin.com/in/mayoracek',
  github: 'https://github.com/Mayo-Racek',
  x: 'https://x.com/MayoRacek',
  bluesky: 'https://bsky.app/profile/mayoracek.bsky.social',
  facebook: null, // Add the exact public profile URL when confirmed.
};

// Public writing. Publish only completed, reviewed articles.
export const posts = [
...seriesPosts,
  {
    "slug": "start-with-the-problem",
    "category": "Data engineering",
    "title": "Start with the problem, not the platform",
    "excerpt": "Before choosing a platform, define the decision it needs to support, the data contract and how you will test the result.",
    "status": "Field note",
    "sections": [
      [
        "A request is not yet a problem statement",
        "A team asks for a dashboard, more tracking or an AI agent. That is a proposed solution, not necessarily the underlying need. I start by asking what decision is difficult today, what manual work stands in the way, who is affected and how we would recognize an improvement.\n\n A dashboard is useful if someone acts on it. Automation is useful if it reliably removes a bottleneck. Without this connection, sophisticated engineering can produce very little value."
      ],
      [
        "Define the contract before choosing tools",
        "Once the outcome is clear, I make inputs and outputs explicit. For measurement, that means defining the business action, its event name, permitted properties, identity rules, consent dependencies and acceptance criteria.\n\n For data models, it means specifying grain, metric definitions, freshness expectations and ownership. For AI workflows, it means allowed tasks, authoritative sources, tool permissions, human approvals and failure behavior. A written contract gives engineers and stakeholders something concrete to test."
      ],
      [
        "Trace the full system, not just the dashboard",
        "A website event may travel through the data layer, client-side tagging, a server-side collection endpoint, an analytics platform and an export into a warehouse. Other tools follow different paths.\n\n When reported numbers disagree, I inspect each boundary rather than assume the dashboard is wrong. I check the browser action, request payload, identifiers, consent conditions, delivery timing, deduplication and transformation logic. The same mindset applies to AI: inspect retrieval, instructions, tool calls, execution traces and final actions as one connected workflow."
      ],
      [
        "Make verification part of delivery",
        "Tests should follow real journeys, including failure paths. I want explicit cases for consent choices, missing inputs, duplicate events, navigation changes and late-arriving data.\n\n In the warehouse, reconciliation and freshness monitoring help distinguish expected differences from defects. For agents, evaluations should cover correct outcomes, incorrect tool use, denied actions and escalation to a human. A feature is not delivered simply because the happy-path demo works. A UAT sign-off should reference test cases and evidence, not only a stakeholder impression."
      ],
      [
        "Build automation with boundaries",
        "Repetitive review work is a promising AI use case, but an agent is not automatically safer or faster than a deterministic script.\n\n Start with the simplest reliable mechanism. When reasoning across varied inputs genuinely helps, keep access narrow, record tool operations, validate proposed changes and require approval for consequential actions. Give operators a way to stop, inspect and reverse a workflow. Evaluate the cost of accepted results rather than the number of model calls."
      ],
      [
        "What a successful solution looks like",
        "A good outcome is not a long list of technologies. It is a process someone can explain, evidence that it produces the intended result, and an operating model that survives after the original engineer steps away.\n\n I look for clarity of purpose, privacy and security by design, repeatable tests, understandable ownership and an honest account of limitations. The goal is useful engineering that earns trust."
      ]
    ]
  }
];

const esc = (v='') => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external=(url,text,label='')=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${label?` aria-label="${esc(label)}"`:''}>${text}</a>`;
const arrow='<span aria-hidden="true">↗</span>';
const path=(s,base='/')=>{const clean=String(s).replace(/^\//,''); const offline=base!=='/'; const target=offline&&(clean===''||clean.endsWith('/'))?clean+'index.html':clean; return base.replace(/\/$/,'')+'/'+target;};
const navLink=(href,name,active,base)=>`<a class="nav-link ${active===name.toLowerCase()?'is-active':''}" data-track-event="navigationClicked" data-track-location="header" data-track-id="${esc(name.toLowerCase())}" href="${path(href,base)}">${name}</a>`;

const socialProfiles = [
 ['LinkedIn','linkedin','LinkedIn',profile.linkedin],
 ['X (Twitter)','x','X',profile.x],
 ['Bluesky','bluesky','Bluesky',profile.bluesky],
 ['Facebook','facebook','Facebook',profile.facebook],
 ['GitHub','github','Github',profile.github]
].filter(item=>item[3]);
function socialIcon(key){
 const paths={
 linkedin:'<rect x="3" y="9" width="4" height="12" rx="1"/><circle cx="5" cy="5" r="2"/><path d="M10 9h4v2c1-2 3-2 4-2 3 0 4 2 4 5v7h-4v-7c0-2-1-2-2-2s-2 1-2 3v6h-4z"/>',
 x:'<path d="M3 3h5l13 18h-5L3 3zm15 0h3l-8 9-2-2 7-7zM3 21h3l7-8-2-2-8 10z"/>',
 bluesky:'<path d="M12 11C9 6 5 3 3 4 0 5 2 12 4 14c1 1 3 1 5 0-3 1-5 3-3 5 2 3 5 1 6-2 1 3 4 5 6 2 2-2 0-4-3-5 2 1 4 1 5 0 2-2 4-9 1-10-2-1-6 2-9 7z"/>',
 facebook:'<path d="M14 21v-8h3l1-4h-4V7c0-1 1-2 2-2h2V2h-3c-4 0-5 2-5 5v2H7v4h3v8z"/>',
 github:'<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.84c.85 0 1.7.11 2.5.33 1.9-1.3 2.74-1.03 2.74-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/>'
 };
 return '<svg class="social-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">'+paths[key]+'</svg>';
}
function socialLinks(location){
 return socialProfiles.map(([label,key,id,url])=>{
  const trackingId=location==='contactSocial'?'contact'+id:new URL(url).hostname;
  return '<a href="'+esc(url)+'" data-track-event="socialLinkClicked" '+(location==='contactSocial'?'data-track-id="'+esc(trackingId)+'" ':'')+'data-track-location="'+location+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(label)+'">'+socialIcon(key)+'<span>'+esc(label)+'</span></a>';
 }).join('');
}

function header(active,base){return '<header class="site-header"><div class="site-container header-inner"><a href="'+path('',base)+'" class="brand" aria-label="Mayo Racek, homepage"><img class="brand-icon" src="'+path('favicon.svg',base)+'?v=3" width="28" height="28" alt="" aria-hidden="true"/><strong>Mayo Racek</strong></a><nav class="site-nav" id="primary-navigation" aria-label="Main navigation">'+navLink('about/','About',active,base)+navLink('blog/','Blog',active,base)+navLink('contact/','Contact',active,base)+'</nav><button class="menu-toggle" type="button" aria-label="Toggle menu" aria-expanded="false" aria-controls="primary-navigation"><span></span><span></span><span></span></button></div></header>';}
/* First-party measurement (consent.js + aether.js). Off until the collector is live:
   with enabled:false no banner, cookie, SDK or network request reaches the page.
   For a local test build: MR_MEASUREMENT=on npm run build */
export const measurement=Object.freeze({
 enabled:(globalThis.process&&globalThis.process.env&&globalThis.process.env.MR_MEASUREMENT==='on')||false,
 endpoint:(globalThis.process&&globalThis.process.env&&globalThis.process.env.MR_COLLECT_ENDPOINT)||'https://collect.mayoracek.com/e',
 consentVersion:1,
 // OneTrust-style groups shown in the preferences. C0001 is always on.
 usedGroups:['C0002']
});
// Consent groups → Google Consent Mode v2 signals.
export const consentModeMap=Object.freeze({C0002:['analytics_storage'],C0003:['functionality_storage','personalization_storage'],C0004:['ad_storage','ad_user_data','ad_personalization']});
function consentBootstrap(){
 if(!measurement.enabled)return '';
 const map=JSON.stringify(consentModeMap);
 const js="window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}"+
 "(function(){var M="+map+",v='"+measurement.consentVersion+"',g=['C0001'],stored=false;"+
 "var c=document.cookie.match(/(?:^|; )mr_consent=([^;]*)/);"+
 "if(c){try{var p=new URLSearchParams(decodeURIComponent(c[1]));if(p.get('v')===v&&p.get('g')){g=p.get('g').split(',');stored=true;}}catch(e){}}"+
 "var all=function(x){var s={security_storage:'granted'};Object.keys(M).forEach(function(k){M[k].forEach(function(t){s[t]=x(k)?'granted':'denied';});});return s;};"+
 "var d=all(function(){return false;});d.wait_for_update=500;gtag('consent','default',d);"+
 "if(stored)gtag('consent','update',all(function(k){return g.indexOf(k)>-1;}));"+
 "window.mrConsent={version:v,groups:g,stored:stored,activeGroups:','+g.join(',')+','};"+
 "dataLayer.push({event:'consentDefault',consent:{schemaVersion:'1.0.0',activeGroups:window.mrConsent.activeGroups,source:stored?'stored':'default'}});})();";
 return '<script>'+js+'</script>';
}
function footer(base,active){
 const col=(title,inner,cls='')=>'<div class="footer-col'+(cls?' '+cls:'')+'"><p class="footer-heading">'+title+'</p>'+inner+'</div>';
 const explore='<nav class="footer-links" aria-label="Footer">'+[['about/','About'],['blog/','Blog'],['resume/','Resume'],['contact/','Contact']].map(([href,label])=>'<a href="'+path(href,base)+'"'+'>'+label+'</a>').join('')+'</nav>';
 const connect='<div class="footer-social">'+socialLinks('footer')+'</div>';
 return '<footer class="site-footer"><div class="site-container footer-main">'+
  '<div class="footer-brand"><a class="brand" href="'+path('',base)+'"><img class="brand-icon" src="'+path('favicon.svg',base)+'?v=3" width="28" height="28" alt="" aria-hidden="true"/><strong>Mayo Racek</strong></a><p>Data engineering, analytics and AI. Notes on measurement architecture, cloud data and trustworthy AI systems.</p><p class="footer-location"><span class="footer-dot" aria-hidden="true"></span>Based in Slovakia · Working internationally</p></div>'+
  col('Explore',explore,'footer-col-explore')+col('Connect',connect,'footer-col-connect')+
  '</div><div class="site-container footer-bottom"><span>© '+new Date().getFullYear()+' Mayo Racek</span><span class="footer-bottom-links"><a href="'+path('rss.xml',base)+'" data-track-ignore>RSS</a>'+(measurement.enabled?'<button class="consent-footer-toggle" type="button" data-consent-open>Cookie settings</button>':'')+'<button class="xray-footer-toggle" type="button" data-xray-open hidden>See what this site tracks <span aria-hidden="true">{ }</span></button><a class="footer-back-top" href="#main-content" data-track-ignore>Back to top <span aria-hidden="true">↑</span></a></span></div></footer>';
}
function shell({title,description,body,active='home',base='/',canonical='',og='website'}){
  const fullTitle= title==='Home'?'Mayo Racek | Data Engineering, Analytics & AI Blog':`${title} | Mayo Racek`;
  const metaDesc=description||'Notes and technical articles by Mayo Racek on data engineering, measurement, analytics and responsible AI.';
  const fullUrl=`https://www.mayoracek.com${title==='Page not found'?'/404/':canonical||'/'}`;
  const noindex = title==='Page not found';
  const pagePath = title==='Page not found'?'/404/':canonical||'/';
  const segments = pagePath.split('/').filter(Boolean);
  const pageType = title==='Page not found' ? 'notFound' : !segments.length ? 'home' : segments[0] === 'blog' && segments.length > 1 ? 'article' : segments[0];
  const pageEvent = {event:'pageViewed',schemaVersion:'1.1.0',page:{pageType,pagePath,pageTitle:title,language:'en',canonicalUrl:fullUrl},activity:{name:'viewPage',category:'navigation',status:'observed'}};
  // Data layer messages remain local until a separately governed collection integration is added.
  const dataLayerInit = '<script>window.dataLayer=window.dataLayer||[];window.dataLayer.push('+JSON.stringify(pageEvent).replace(/</g,'\\u003c')+');</script>';
  const homeUrl='https://www.mayoracek.com/';
  const personId=homeUrl+'#person';
  const websiteId=homeUrl+'#website';
  const blogId=homeUrl+'blog/#blog';
  const article=posts.find(item=>canonical==='/blog/'+item.slug+'/');
  const ogImage=homeUrl+'og/'+(article?article.slug:'default')+'.jpg';
  const ogImageAlt=article?article.title+' by Mayo Racek':'Mayo Racek, Data & AI Solutions Architect';
  const pageNames={'/about/':'About','/blog/':'Blog','/resume/':'Resume','/contact/':'Contact'};
  const crumbs=noindex||pagePath==='/'?[]:[{name:'Home',item:homeUrl},...(article?[{name:'Blog',item:homeUrl+'blog/'},{name:article.title,item:fullUrl}]:[{name:pageNames[pagePath]||title,item:fullUrl}])];
  const words=text=>String(text).split(/\s+/).filter(Boolean).length;
  const structured=[
    {'@type':'Person','@id':personId,name:profile.name,url:homeUrl,
     image:{'@type':'ImageObject','@id':homeUrl+'#portrait',url:homeUrl+'mayo-profile.png',width:1254,height:1254,caption:'Mayo Racek'},
     jobTitle:profile.role,
     description:'Data & AI Solutions Architect based in Slovakia with more than 17 years in measurement architecture, cloud data engineering, analytics and applied AI.',
     homeLocation:{'@type':'Country',name:'Slovakia'},
     worksFor:{'@type':'Organization',name:'Powerful Data s.r.o.'},
     alumniOf:{'@type':'CollegeOrUniversity',name:'City University of Seattle'},
     sameAs:socialProfiles.map(item=>item[3]),
     knowsAbout:['Measurement architecture','Google Analytics 4','Google Tag Manager','Server-side tagging','Consent management','Data engineering','BigQuery','Dataform','Analytics engineering','Data quality','Looker Studio','Python','Google Cloud','AI agents','Agentic automation','AI governance']},
    {'@type':'WebSite','@id':websiteId,url:homeUrl,name:'Mayo Racek',alternateName:['mayoracek.com','Mayo Racek Blog'],
     description:'Articles and notes by Mayo Racek on measurement architecture, data engineering, analytics and applied AI.',
     inLanguage:'en',publisher:{'@id':personId},author:{'@id':personId}}
  ];
  if(!noindex){
    const pageType=article?'WebPage':pagePath==='/about/'?'ProfilePage':pagePath==='/blog/'?'CollectionPage':pagePath==='/contact/'?'ContactPage':'WebPage';
    const webPage={'@type':pageType,'@id':fullUrl+'#webpage',url:fullUrl,name:fullTitle,description:metaDesc,inLanguage:'en',
      isPartOf:{'@id':websiteId},primaryImageOfPage:{'@type':'ImageObject',url:ogImage,width:1200,height:630},
      ...(crumbs.length?{breadcrumb:{'@id':fullUrl+'#breadcrumb'}}:{})};
    if(pagePath==='/')Object.assign(webPage,{about:{'@id':personId}});
    if(pagePath==='/about/')Object.assign(webPage,{name:'About Mayo Racek',mainEntity:{'@id':personId}});
    if(pagePath==='/resume/')Object.assign(webPage,{about:{'@id':personId},mainEntity:{'@id':personId}});
    if(pagePath==='/contact/')Object.assign(webPage,{about:{'@id':personId}});
    if(pagePath==='/blog/')Object.assign(webPage,{'@id':fullUrl+'#collection',name:'Blog',
      mainEntity:{'@type':'ItemList',itemListElement:posts.map((p,i)=>({'@type':'ListItem',position:i+1,url:homeUrl+'blog/'+p.slug+'/',name:p.title}))}});
    structured.push(webPage);
    if(pagePath==='/blog/'||article)structured.push({'@type':'Blog','@id':blogId,url:homeUrl+'blog/',name:'Mayo Racek Blog',
      description:'Practical articles on measurement, cloud data engineering and trustworthy AI systems.',inLanguage:'en',
      author:{'@id':personId},publisher:{'@id':personId},isPartOf:{'@id':websiteId},
      blogPost:posts.map(p=>({'@id':homeUrl+'blog/'+p.slug+'/#article'}))});
    if(article){
      const text=article.sections.flatMap(([heading,...blocks])=>[heading,...blocks.map(b=>typeof b==='string'?b:b.type==='scope'?b.text:'')]).join(' ');
      structured.push({'@type':'BlogPosting','@id':fullUrl+'#article',headline:article.title,description:article.excerpt,url:fullUrl,mainEntityOfPage:fullUrl,
        image:[ogImage],inLanguage:'en',
        author:{'@type':'Person','@id':personId,name:profile.name,url:homeUrl+'about/'},publisher:{'@id':personId},
        isPartOf:{'@id':blogId},articleSection:article.category,wordCount:words(text),
        ...(article.date?{dateModified:article.date}:{})});
    }
    if(crumbs.length)structured.push({'@type':'BreadcrumbList','@id':fullUrl+'#breadcrumb',
      itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:c.item}))});
  }
  const jsonLd='<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':structured}).replace(/</g,'\\u003c')+'</script>';
  const heroImagePreload=title==='Home'?'<link rel="preload" as="image" href="'+path('mayo-portrait-cropped.webp',base)+'" fetchpriority="high"/>':'';

  const articleMeta=article?'<meta property="article:author" content="'+homeUrl+'about/"/><meta property="article:section" content="'+esc(article.category)+'"/>'+(article.date?'<meta property="article:modified_time" content="'+esc(article.date)+'"/>':''):'';
  const relMe=socialProfiles.map(item=>'<link rel="me" href="'+esc(item[3])+'"/>').join('');
  const robots=noindex?'<meta name="robots" content="noindex, follow"/>':'<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1"/>';
  const canonicalTag=noindex?'':'<link rel="canonical" href="'+esc(fullUrl)+'"/>';
  return `<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><title>${esc(fullTitle)}</title><meta name="description" content="${esc(metaDesc)}"/><meta name="author" content="Mayo Racek"/>${robots}${canonicalTag}<meta name="color-scheme" content="dark"/><meta name="theme-color" content="#191B1F"/><meta property="og:type" content="${esc(og)}"/><meta property="og:site_name" content="Mayo Racek"/><meta property="og:locale" content="en_US"/><meta property="og:title" content="${esc(fullTitle)}"/><meta property="og:description" content="${esc(metaDesc)}"/><meta property="og:url" content="${esc(fullUrl)}"/><meta property="og:image" content="${ogImage}"/><meta property="og:image:type" content="image/jpeg"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content="${esc(ogImageAlt)}"/>${articleMeta}<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:site" content="@MayoRacek"/><meta name="twitter:creator" content="@MayoRacek"/><meta name="twitter:image" content="${ogImage}"/><meta name="twitter:image:alt" content="${esc(ogImageAlt)}"/>${heroImagePreload}${jsonLd}${consentBootstrap()}${dataLayerInit}<link rel="icon" href="${path('favicon.svg',base)}?v=3" type="image/svg+xml"/><link rel="icon" href="${path('icon-192.png',base)}" type="image/png" sizes="192x192"/><link rel="apple-touch-icon" href="${path('apple-touch-icon.png',base)}"/><link rel="manifest" href="${path('site.webmanifest',base)}"/><link rel="alternate" type="application/rss+xml" title="Mayo Racek Blog" href="${homeUrl}rss.xml"/>${relMe}<link rel="stylesheet" href="${path('styles.css',base)}"/><link rel="stylesheet" href="${path('interactive.css',base)}"/></head><body><a class="skip-link" href="#main-content">Skip to content</a>${header(active,base)}<main id="main-content">${body}</main>${footer(base,active)}<script defer src="${path('site-analytics.js',base)}"></script>${measurement.enabled?`<script defer src="${path('consent.js',base)}" data-version="${measurement.consentVersion}" data-groups="${measurement.usedGroups.join(',')}"></script><script defer src="${path('aether.js',base)}" data-endpoint="${esc(measurement.endpoint)}"></script>`:''}<script defer src="${path('interactive.js',base)}"></script><script defer src="${path('xray.js',base)}"></script><script>(function(){const b=document.querySelector('.menu-toggle');const n=document.querySelector('.site-nav');if(b&&n){const close=()=>{b.setAttribute('aria-expanded','false');n.classList.remove('open')};b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));n.classList.toggle('open',open)});n.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();b.focus()}});document.addEventListener('click',e=>{if(!b.contains(e.target)&&!n.contains(e.target))close()})}})();</script></body></html>`;
}

// Retired posts keep their URL and send readers to the article that replaced them.
export const retiredPosts = Object.freeze({'agentic-core-building-a-reliable-agent-harness':'how-i-build-ai-agents-i-can-trust'});
export function renderRedirect(slug){
 const target='https://www.mayoracek.com/blog/'+retiredPosts[slug]+'/';
 return '<html lang="en"><head><meta charset="utf-8"/><title>Moved</title><meta name="robots" content="noindex, follow"/><link rel="canonical" href="'+target+'"/><meta http-equiv="refresh" content="0; url=/blog/'+retiredPosts[slug]+'/"/></head><body><p>This article has moved: <a href="/blog/'+retiredPosts[slug]+'/">read the new version</a>.</p></body></html>';
}
export const articlePreviews = [
 {category:'Measurement architecture', title:'Designing a measurement framework that works', excerpt:'A preview of an upcoming article about business goals, event contracts and reliable measurement.'},
 {category:'Data engineering', title:'Building reliable data pipelines with BigQuery', excerpt:'A preview of an upcoming article on data modelling, quality checks and operational reliability.'},
];
const categoryKey=c=>String(c).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function previewCard(p){
 return '<section class="post-card post-preview" data-category="'+categoryKey(p.category)+'" data-nosnippet><div class="post-topline"><span>'+esc(p.category)+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.excerpt)+'</p><span class="preview-label">Article preview · Coming soon</span></section>';
}

function postCard(p,base){return `<a class="post-card" data-category="${categoryKey(p.category)}" data-track-event="articleSelected" data-track-location="blogGrid" data-track-id="${esc(p.slug)}" href="${path(`blog/${p.slug}/`,base)}"><div class="post-topline"><span>${esc(p.category)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="card-link">Read the article <span aria-hidden="true">↗</span></span></a>`;}
// Add reviewed external articles here each month. No placeholder links are published.
export const curatedReading = { month: 'December 2026', articles: [] };
function readingRoom(){
 const items=curatedReading.articles.filter(a=>a.title&&a.author&&/^https?:\/\//i.test(a.url));
 return '<section class="section reading-room" aria-labelledby="reading-room-title"><div class="site-container"><p class="kicker">THE READING ROOM · '+esc(curatedReading.month)+'</p><h2 id="reading-room-title">Worth reading.</h2><p>A monthly selection of articles, research and ideas from people building interesting things in data, engineering and AI.</p>'+(items.length?'<ul>'+items.map(a=>'<li><a class="text-link" href="'+esc(a.url)+'" target="_blank" rel="noopener noreferrer">'+esc(a.title)+' ↗</a><p>'+esc(a.author)+(a.publication?' · '+esc(a.publication):'')+'</p>'+(a.note?'<p>'+esc(a.note)+'</p>':'')+'</li>').join('')+'</ul>':'<p>First selection coming soon.</p>')+'</div></section>';
}
export function renderHome(base='/'){
 const hero='<section class="hero"><div class="hero-shine hero-shine-a"></div><div class="hero-shine hero-shine-b"></div><div class="site-container hero-grid"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-rule"></span><span class="eyebrow-item">MEASUREMENT ARCHITECTURE</span> <span class="mid-dot">·</span> <span class="eyebrow-item">DATA ENGINEERING</span> <span class="mid-dot">·</span> <span class="eyebrow-item">APPLIED AI SOLUTIONS</span></div><h1><span class="headline-desktop">Engineering data for an <em>AI-driven world.</em></span><span class="headline-mobile">Engineering data for an <em><span class="nowrap">AI-driven</span> world.</em></span></h1><p class="hero-intro">I help businesses build reliable measurement architectures, scalable data pipelines and practical AI solutions. I write about the technologies, challenges and engineering principles behind them.</p><div class="hero-actions"><a class="btn btn-primary" data-track-event="ctaClicked" data-track-id="heroReadBlog" data-track-location="hero" href="'+path('blog/',base)+'">Read my blog <span aria-hidden="true">↗</span></a><a class="btn btn-outline" data-track-event="ctaClicked" data-track-id="heroAboutMe" data-track-location="hero" href="'+path('about/',base)+'">About me <span aria-hidden="true">↗</span></a></div><div class="hero-signoff"><span class="little-line"></span><p>17+ years in data and analytics.</p></div></div><div class="hero-visual" aria-label="Portrait of Mayo Racek"><div class="orb orb-a"></div><div class="orb orb-b"></div><div class="portrait-floor"></div><img class="portrait" src="'+path('mayo-portrait-cropped.webp',base)+'" width="415" height="643" fetchpriority="high" decoding="async" alt="Mayo Racek, data engineer and writer"/></div></div><div class="hero-bottom-fade"></div></section>';
 const writing='<section class="section home-writing" aria-labelledby="latest-writing-title"><div class="site-container"><div class="section-head"><h2 id="latest-writing-title">Latest from my blog</h2><button class="lab" type="button" data-xray-open hidden>Inspect live events ↗</button></div><div class="post-grid">'+posts.slice(0,3).map(p=>postCard(p,base)).join('')+articlePreviews.slice(0,Math.max(0,3-posts.length)).map(previewCard).join('')+'</div>'+(posts.length+articlePreviews.length>3?'<a class="text-link home-writing-all" data-track-event="ctaClicked" data-track-id="homeAllArticles" data-track-location="homeWriting" href="'+path('blog/',base)+'">All articles <span aria-hidden="true">↗</span></a>':'')+'</div></section>';
 return shell({title:'Home',description:'Mayo Racek designs measurement architectures, scalable data pipelines and applied AI solutions, and writes about the engineering principles behind them.',body:hero+writing+readingRoom(),active:'home',base,canonical:'/'});
}
function blogFilter(){
 const items=[...posts,...articlePreviews];
 const categories=[...new Set(items.map(p=>p.category))];
 if(categories.length<2)return '';
 const chip=(key,label,count,active)=>'<button type="button" class="filter-chip'+(active?' is-active':'')+'" data-filter="'+key+'" aria-pressed="'+active+'">'+esc(label)+'<span class="chip-count">'+count+'</span></button>';
 return '<div class="blog-filter" role="group" aria-label="Filter articles by topic" hidden>'+chip('all','All',items.length,true)+categories.map(c=>chip(categoryKey(c),c,items.filter(p=>p.category===c).length,false)).join('')+'</div>';
}
export function renderBlog(base='/'){
 const body=`<section class="page-hero small-hero"><div class="site-container"><h1>Blog</h1></div></section><section class="section blog-listing"><div class="site-container">${blogFilter()}<div class="post-grid">${posts.map(x=>postCard(x,base)).join('')}${articlePreviews.map(previewCard).join('')}</div></div></section>`;
 return shell({title:'Blog',description:'Practical articles on measurement, cloud data engineering and trustworthy AI systems by Mayo Racek.',body,active:'blog',base,canonical:'/blog/'});
}
// Build-time syntax highlighting for article code (no client-side library).
const CODE_KEYWORDS=new Set('def class return if elif else for while in not is and or raise from import with as try except finally lambda pass break continue yield async await None True False true false null'.split(' '));
const CODE_BUILTINS=new Set('print sum str int type len enumerate dict list set range isinstance open super float bool tuple'.split(' '));
function codeLanguage(code){
 const text=code.trim();
 if(/^[{[]/.test(text)){try{JSON.parse(text);return 'json'}catch(_){}}
 if(/^(python|pip|export|source|cd|npm|npx|node|git)\b/m.test(text)&&!/^\s*(def|class|from|import)\b/m.test(text))return 'shell';
 return 'python';
}
function highlightCode(code,lang){
 const pattern=/(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@[A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)|((?:^|(?<=\s))--?[A-Za-z][\w-]*)|([A-Za-z_]\w*)/gm;
 let out='',last=0,match;
 const span=(cls,text)=>'<span class="tok-'+cls+'">'+esc(text)+'</span>';
 while((match=pattern.exec(code))){
  const [token,comment,string,decorator,number,flag,word]=match;
  out+=esc(code.slice(last,match.index));
  last=match.index+token.length;
  const after=code.slice(last).match(/^\s*(.)/)?.[1]||'';
  const lineStart=!code.slice(code.lastIndexOf('\n',match.index-1)+1,match.index).trim();
  if(comment!==undefined)out+=span('comment',token);
  else if(string!==undefined)out+=span(after===':'&&lang!=='shell'?'key':'string',token);
  else if(decorator!==undefined)out+=span('decorator',token);
  else if(number!==undefined)out+=span('number',token);
  else if(flag!==undefined)out+=lang==='shell'?span('flag',token):esc(token);
  else if(lang==='shell'&&lineStart)out+=span('cmd',token);
  else if(CODE_KEYWORDS.has(word))out+=span('keyword',token);
  else if(lang==='shell')out+=/^[A-Z][A-Z0-9_]+$/.test(word)?span('const',token):esc(token);
  else if(CODE_BUILTINS.has(word)&&after==='(')out+=span('builtin',token);
  else if(after==='(')out+=span('fn',token);
  else if(/^[A-Z][a-z]/.test(word))out+=span('class',token);
  else if(/^[A-Z][A-Z0-9_]+$/.test(word))out+=span('const',token);
  else out+=esc(token);
 }
 return out+esc(code.slice(last));
}
const CODE_LABELS={python:'Python',shell:'Shell',json:'JSON',sql:'SQL',yaml:'YAML',markdown:'Markdown',javascript:'JavaScript',text:'Text'};
const SQL_KEYWORDS=new Set('select from where group by order with as join left inner on and or not in is null case when then else end create replace table model options sum count countif avg max min distinct union all using limit having cast safe_cast coalesce if'.split(' '));
function highlightSimple(code,lang){
 const lineComment=lang==='sql'?'--':lang==='yaml'||lang==='markdown'?'#':lang==='javascript'?'//':null;
 const pattern=/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`[^`\n]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w.]*)/g;
 return code.split('\n').map(line=>{
  let body=line,comment='';
  if(lineComment){
   const idx=lang==='markdown'?(/^\s*#/.test(line)?line.search(/#/):-1):line.indexOf(lineComment);
   if(idx>=0&&!(lang==='yaml'&&idx>0&&!/\s/.test(line[idx-1]))){body=line.slice(0,idx);comment=line.slice(idx);}
  }
  let out='',last=0,m;
  if(lang==='markdown'){out=esc(body);}
  else{
   while((m=pattern.exec(body))){
    out+=esc(body.slice(last,m.index));last=m.index+m[0].length;
    const after=body.slice(last).match(/^\s*(.)/)?.[1]||'';
    if(m[1])out+='<span class="tok-'+(after===':'?'key':'string')+'">'+esc(m[1])+'</span>';
    else if(m[2])out+='<span class="tok-number">'+esc(m[2])+'</span>';
    else if(lang==='sql'&&SQL_KEYWORDS.has(m[3].toLowerCase()))out+='<span class="tok-keyword">'+esc(m[3])+'</span>';
    else if(lang==='yaml'&&after===':')out+='<span class="tok-key">'+esc(m[3])+'</span>';
    else if((lang==='sql'||lang==='javascript')&&after==='(')out+='<span class="tok-fn">'+esc(m[3])+'</span>';
    else if(lang==='javascript'&&CODE_KEYWORDS.has(m[3])||lang==='javascript'&&/^(function|const|let|return|require|module|exports)$/.test(m[3]))out+='<span class="tok-keyword">'+esc(m[3])+'</span>';
    else out+=esc(m[3]);
   }
   out+=esc(body.slice(last));
  }
  return out+(comment?'<span class="tok-comment">'+esc(comment)+'</span>':'');
 }).join('\n');
}
function codeBlock(value,explicit,caption){
 const lang=explicit||codeLanguage(value);
 const body=['python','shell','json'].includes(lang)?highlightCode(value,lang):highlightSimple(value,lang);
 return '<div class="code-block" data-lang="'+lang+'"><div class="code-head"><span class="code-lang">'+(caption?esc(caption):(CODE_LABELS[lang]||lang))+'</span></div><pre><code>'+body+'</code></pre></div>';
}
// Inline formatting for article prose: `code`, **bold**, [label](url). Text is escaped first.
function inline(text){
 return esc(text)
  .replace(/`([^`]+)`/g,'<code class="inline-code">$1</code>')
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g,(m,label,href)=>href.startsWith('/')
   ?'<a class="text-link" href="'+href+'">'+label+'</a>'
   :'<a class="text-link" href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+'<span class="sr-only"> (opens in a new tab)</span></a>');
}
function articleBlock(block,base){
 if(typeof block==='string')return block.split(/\n\s*\n/).filter(Boolean).map(t=>'<p>'+inline(t.trim())+'</p>').join('');
 switch(block.type){
  case 'code':return codeBlock(block.text,block.lang,block.caption);
  case 'scope':return '<aside class="article-scope"><p>'+inline(block.text)+'</p></aside>';
  case 'callout':return '<aside class="article-callout'+(block.tone?' is-'+esc(block.tone):'')+'">'+(block.title?'<p class="article-callout-title">'+esc(block.title)+'</p>':'')+'<p>'+inline(block.text)+'</p></aside>';
  case 'list':{const tag=block.ordered?'ol':'ul';return '<'+tag+' class="article-list">'+block.items.map(i=>'<li>'+inline(i)+'</li>').join('')+'</'+tag+'>';}
  case 'table':return '<div class="article-table-wrap"><table class="article-table"><thead><tr>'+block.head.map(h=>'<th scope="col">'+inline(h)+'</th>').join('')+'</tr></thead><tbody>'+block.rows.map(r=>'<tr>'+r.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  case 'figure':return '<figure class="article-figure"><img src="'+path(block.src,base)+'" alt="'+esc(block.alt)+'" width="'+block.width+'" height="'+block.height+'" loading="lazy" decoding="async"/>'+(block.caption?'<figcaption>'+inline(block.caption)+'</figcaption>':'')+'</figure>';
  case 'downloads':return '<ul class="article-downloads">'+block.files.map(([file,label])=>'<li><a class="text-link" href="'+path(block.dir+'/'+file,base)+'" download>'+esc(file)+'</a>'+(label?' <span>'+esc(label)+'</span>':'')+'</li>').join('')+'</ul>';
  default:throw new Error('Unknown article block type: '+block.type);
 }
}
const headingAnchor=heading=>heading.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-');
function articleToc(p){
 if(p.sections.length<4)return {aside:'',inline:''};
 const items='<ol>'+p.sections.map(([heading])=>'<li><a href="#'+esc(headingAnchor(heading))+'">'+esc(heading)+'</a></li>').join('')+'</ol>';
 return {
  aside:'<aside class="article-aside"><nav class="article-toc" aria-label="On this page"><span class="article-toc-title">On this page</span>'+items+'</nav></aside>',
  inline:'<details class="article-toc-mobile"><summary>On this page <span class="toc-count">'+p.sections.length+' sections</span></summary><nav aria-label="On this page">'+items+'</nav></details>'
 };
}
export function renderPost(slug,base='/'){
 const p=posts.find(item=>item.slug===slug);
 if(!p)throw new Error('Unknown post '+slug);
 const sections=p.sections.map(([heading,...blocks])=>{
  const anchor=headingAnchor(heading);
  return '<section class="blog-article-section" aria-labelledby="'+esc(anchor)+'"><h2 id="'+esc(anchor)+'">'+esc(heading)+'</h2>'+blocks.map(b=>articleBlock(b,base)).join('')+'</section>';
 }).join('');
 const meta=p.date?' · <time datetime="'+esc(p.date)+'">'+esc(new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(p.date)))+'</time>':'';
 const series=p.series?'<nav class="article-series" aria-label="'+esc(p.series.name)+'"><p class="article-series-title">'+esc(p.series.name)+'</p><ol>'+p.series.parts.map(slug=>{const s=posts.find(x=>x.slug===slug);return s?'<li>'+(slug===p.slug?'<span aria-current="page">'+esc(s.title)+'</span>':'<a href="'+path('blog/'+slug+'/',base)+'">'+esc(s.title)+'</a>')+'</li>':'';}).join('')+'</ol></nav>':'';
 const articleHeader='<header class="blog-article-header"><div class="site-container"><a class="back-link" href="'+path('blog/',base)+'">← Back to the blog</a><p class="blog-article-category">'+esc(p.category)+'</p><h1>'+esc(p.title)+'</h1><p class="blog-article-deck">'+esc(p.excerpt)+'</p><p class="blog-article-byline">By <strong>Mayo Racek</strong>'+meta+'</p></div></header>';
 const toc=articleToc(p);
 const articleBody='<div class="site-container article-layout'+(toc.aside?' has-toc':'')+'">'+toc.aside+'<div class="blog-article-content">'+toc.inline+series+sections+'<footer class="blog-article-footer"><a class="text-link" href="'+path('blog/',base)+'">← Back to the blog</a></footer></div></div>';
 return shell({title:p.title,description:p.excerpt,body:'<article class="blog-article">'+articleHeader+articleBody+'</article>',active:'blog',base,canonical:'/blog/'+slug+'/',og:'article'});
}

export function renderAbout(base='/'){
 const hero='<section class="page-hero about-hero about-new"><div class="site-container about-hero-grid"><div class="about-new-copy"><span class="kicker">ABOUT ME</span><h1>Hi, I’m <em>Mayo.</em></h1><p>I am a data and AI solutions architect based in Slovakia, working with international teams. My focus is designing data systems that businesses can rely on.</p><p>I started this blog to share my experience, explore new ideas and learn from others working in data and AI.</p><div class="hero-actions"><a class="btn btn-primary" data-track-event="resumeDownloadClicked" data-track-id="aboutDownloadResume" data-track-location="aboutHero" href="'+path('Mayo_Racek_CV.pdf',base)+'" download="Mayo_Racek_CV.pdf">Download My CV <span aria-hidden="true">↓</span></a><a class="btn btn-outline" href="'+path('resume/',base)+'">View My Experience <span aria-hidden="true">↗</span></a></div></div><div class="about-photo"><img src="'+path('mayo-portrait-cropped.webp',base)+'" alt="Portrait of Mayo Racek" width="402" height="528"/></div></div></section>';
 const chapters=[
  ['My background','My career began in digital marketing and measurement. Over time, it expanded into analytics architecture, cloud data engineering and automation. What has stayed constant is my interest in understanding how systems work and how to make them better.'],
  ['What I do','I have more than 17 years of experience in data and analytics, including six years supporting global measurement and analytics for a Fortune 200 company as a consultant. My work spans measurement frameworks, consent-aware tracking, cloud data platforms, data quality, analytics and activation. I am also developing AI agents and exploring how to evaluate, secure and operate them responsibly.'],
  ['Family and football','I am a husband and father of three. Family comes first, and football has been a lifelong passion. I enjoy the game itself, the discipline behind it and the way it brings people together.'],
  ['A curious mind','Astronomy has fascinated me for years. I enjoy learning about the universe as much as I enjoy exploring new technologies. I value continuous learning and sharing knowledge, especially when something I have learned can help someone else.']
 ];
 const story='<section class="section about-story" aria-label="More about Mayo"><div class="site-container">'+chapters.map(([title,description])=>'<article class="about-story-row"><div class="about-story-heading"><h2>'+esc(title)+'</h2></div><div class="about-story-copy"><p>'+esc(description)+'</p></div></article>').join('')+'<div class="about-story-ending"><p>Questions, feedback or ideas are always welcome.</p><a class="text-link" href="'+path('contact/',base)+'">Get in touch <span aria-hidden="true">↗</span></a><a class="text-link" href="'+path('blog/',base)+'">Read the blog <span aria-hidden="true">↗</span></a></div></div></section>';
 return shell({title:'About Me',description:'Meet Mayo Racek, a data engineering professional from Slovakia with 17+ years of experience, six years supporting a Fortune 200 company, and interests in family, football, astronomy and AI.',body:hero+story,active:'about',base,canonical:'/about/'});
}

export function renderResume(base='/'){
 const experiences=[
  ['2023 - Present','Founder & Senior Data Consultant','Powerful Data s.r.o.','Independent consultancy across measurement architecture, cloud data engineering, attribution, analytics and reporting.'],
  ['2021 - Present','Senior Technical Data Analyst & Analytics Lead','International consulting','Global measurement and analytics delivery for a Fortune 200 organization, including consent controls, QA, data engineering and cross-team technical leadership.'],
  ['2020 - 2021','Senior Technical Analyst','Enterprise analytics','Implementation, measurement quality assurance, audits and reporting.'],
  ['2016 - 2020','Digital Analytics Consultant','Data and measurement consulting','Measurement frameworks, KPIs, experimentation and stakeholder workshops.'],
  ['2014 - 2016','Digital Analytics & Marketing Specialist','Digital analytics','Digital performance reporting, marketing and conversion measurement.'],
  ['2010 - 2014','Independent Digital Marketing Consultant','Small and mid-sized businesses','SEO, website analytics, conversion improvement and advisory work.']
 ];
 const capabilities=[
  ['Measurement Architecture','GA4, GTM, web & server-side tracking, event design, data layer, consent and QA.'],
  ['Cloud Data Engineering','BigQuery, Dataform, SQL modelling, pipelines, data quality and monitoring.'],
  ['Analytics & Activation','Business KPIs, Looker Studio, Tableau, customer data integration and operational insights.'],
  ['AI & Automation','Python, APIs, Google Cloud, agent workflows, evaluation, governance and cost awareness.']
 ];
 const hero='<section class="resume-v2-hero"><div class="site-container resume-v2-hero-inner"><div class="resume-v2-copy"><span class="kicker">PROFESSIONAL RESUME</span><h1>Mayo Racek</h1><p class="resume-v2-role">Data &amp; AI Solutions Architect</p><p class="resume-v2-intro">Data and analytics consultant with experience in measurement architecture, cloud data engineering and analytics. Six years supporting global analytics for a Fortune 200 organization through consulting.</p><div class="resume-v2-meta"><span>17+ years in data and analytics</span><span>Slovakia · International collaboration</span></div><div class="hero-actions"><a class="btn btn-primary" data-track-event="resumeDownloadClicked" data-track-id="resumeHeroDownload" data-track-location="resumeHero" href="'+path('Mayo_Racek_CV.pdf',base)+'" download="Mayo_Racek_CV.pdf">Download Resume (PDF) <span aria-hidden="true">↓</span></a><a class="btn btn-outline" href="'+profile.linkedin+'" target="_blank" rel="noopener noreferrer">LinkedIn Profile <span aria-hidden="true">↗</span></a></div></div><div class="resume-v2-photo"><img src="'+path('mayo-portrait-cropped.webp',base)+'" alt="Portrait of Mayo Racek" width="402" height="528"/></div></div></section>';
 const intro='<section class="section resume-v2-section"><div class="site-container"><div class="section-head"><div><h2>Technical expertise</h2></div></div><div class="resume-v2-expertise">'+capabilities.map(([name,description],i)=>'<article><span class="resume-v2-id">0'+(i+1)+'</span><h3>'+esc(name)+'</h3><p>'+esc(description)+'</p></article>').join('')+'</div></div></section>';
 const experience='<section class="section resume-v2-experience"><div class="site-container"><div class="section-head"><div><h2>Professional experience</h2></div></div><ol class="career-timeline">'+experiences.map(([period,role,org,description])=>'<li><span class="career-date">'+esc(period)+'</span><div class="career-content"><h3>'+esc(role)+'</h3><span class="career-company">'+esc(org)+'</span><p>'+esc(description)+'</p></div></li>').join('')+'</ol></div></section>';
 const last='<section class="section resume-v2-education"><div class="site-container resume-education-grid"><div><h2>Education</h2><p><strong>MBA in Marketing</strong> · City University of Seattle (2010–2012)</p><p>Bachelor degree in Business Administration and Management (2006–2009)</p></div><div class="resume-education-action"><h3>Download my CV</h3><a class="btn btn-primary" data-track-event="resumeDownloadClicked" data-track-id="resumeBottomDownload" data-track-location="resumeEducation" href="'+path('Mayo_Racek_CV.pdf',base)+'" download="Mayo_Racek_CV.pdf">Download Resume (PDF) <span aria-hidden="true">↓</span></a></div></div></section>';
 return shell({title:'Resume',description:'Mayo Racek: Data and AI Solutions Architect with more than 17 years in measurement, BigQuery, data engineering, analytics and automation.',body:hero+intro+experience+last,active:'resume',base,canonical:'/resume/'});
}

function enquiryForm(base='/'){const html="<section class=\"contact-focus\" id=\"enquiry\" aria-labelledby=\"contact-title\"><div class=\"site-container contact-focus-grid\"><div class=\"contact-focus-intro\"><span class=\"kicker\">LET'S CONNECT</span><h1 id=\"contact-title\">Get in <em>touch.</em></h1><p>If you have a question about data or AI, want to discuss a project or have feedback on an article, I would be happy to hear from you. Feel free to connect with me on LinkedIn, GitHub or X.</p><a class=\"contact-direct-link\" href=\"mailto:me@mayoracek.com\" data-track-event=\"contactMethodSelected\" data-track-id=\"directEmail\" data-track-location=\"contactIntro\">Email me directly <span aria-hidden=\"true\">↗</span></a></div><div class=\"enquiry-card contact-focus-form\"><form id=\"project-brief\"><div class=\"enquiry-field\"><label for=\"brief-need\">What is your message about?</label><select id=\"brief-need\" name=\"need\" required><option value=\"\">Select a topic</option><option value=\"collect\">Measurement or tracking</option><option value=\"connect\">Data engineering or analytics</option><option value=\"activate\">AI and automation</option><option value=\"unsure\">General question</option><option value=\"other\">Other</option></select></div><div class=\"enquiry-field\"><label for=\"brief-details\">Your message</label><textarea id=\"brief-details\" name=\"details\" rows=\"3\" minlength=\"8\" maxlength=\"1400\" required placeholder=\"How can I help?\"></textarea></div><div class=\"enquiry-actions\"><button class=\"btn btn-primary\" type=\"submit\">Send Message <span aria-hidden=\"true\">↗</span></button></div><p class=\"enquiry-feedback\" id=\"brief-feedback\" role=\"status\" aria-live=\"polite\"></p><p class=\"enquiry-privacy\">Opens your email app with a draft. You must press Send there. This site does not transmit or save your message. Please avoid confidential information.</p></form></div><div class=\"contact-networks\"><span class=\"contact-networks-label\">Or connect on</span><nav class=\"contact-network-links\" aria-label=\"Connect with Mayo on social media\">__SOCIAL_LINKS__</nav></div></div></section>";return html.replace('__SOCIAL_LINKS__',socialLinks('contactSocial'))+'<script defer src="'+path('intake.js',base)+'"></script>';}

export function renderContact(base='/'){
 return shell({title:'Contact',description:'Contact Mayo Racek about data engineering, analytics, digital measurement, practical AI or an article. Choose a topic and prepare a short email.',body:enquiryForm(base),active:'contact',base,canonical:'/contact/'});
}

export function renderNotFound(base='/'){
 const body=`<section class="page-hero small-hero"><div class="site-container"><span class="kicker">404 / PAGE NOT FOUND</span><h1>That page isn't <em>here.</em></h1><p>Try the homepage or browse the blog for recent writing.</p><div class="hero-actions"><a class="btn btn-primary" href="${path('',base)}">Go home <span aria-hidden="true">↗</span></a></div></div></section>`;
 return shell({title:'Page not found',body,active:'home',base});
}
