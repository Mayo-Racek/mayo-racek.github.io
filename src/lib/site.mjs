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
{
  "slug": "agentic-core-building-a-reliable-agent-harness",
  "category": "Applied AI solutions",
  "title": "Agentic Core: Building a Reliable AI Agent Harness from Scratch",
  "excerpt": "A tested, local-first Python reference harness for controlled tool execution, deterministic verification and auditable failures.",
  "status": "Technical tutorial",
  "sections": [
    [
      "The problem: a convincing answer is not evidence",
      "A language model can produce a convincing explanation while selecting the wrong tool, applying an incorrect metric definition or exceeding an execution budget. In analytics, a plausible number can be worse than an explicit failure because a decision maker may act on it. The engineering question is not simply how to prompt a model, but how to establish an execution environment in which its proposed actions are constrained and its results can be checked.\n\nThis tutorial introduces Agentic Core as a small reference harness inspired by the Learn, Guard, Review and Score approach discussed in the Google engineering video linked below. It is an original minimal implementation, not an official Google framework. We deliberately start without a live model, cloud account or customer data. A deterministic request represents the proposed action that a model could eventually produce. This lets us test the execution boundary before adding nondeterministic behavior."
    ],
    [
      "1. Define the business contract",
      "The example business question is revenue by country. Our synthetic transaction dataset contains two German transactions worth 120.00 and 80.50 euros, and one Slovak transaction worth 50.00 euros. Revenue means the sum of those transaction amounts, with no tax, refund or currency conversion logic. Amounts are represented in integer cents, not floating-point values. The expected German total is 200.50 euros.\n\nThe only permitted tool is revenue, and the only permitted country arguments are DE and SK. The task has a maximum number of tool calls. The final result must be withheld when policy checks or verification fail. An empty task must be rejected. These are deliberately narrow requirements; real business metric definitions also need time windows, freshness, currency, ownership and treatment of missing data."
    ],
    [
      "2. Understand the execution architecture",
      "The execution path is request → policy check → tool execution → verification → structured response. A shared trace identifier connects the stages. A denied request never reaches the corresponding tool. A tool exception produces a failed result, while an incorrect returned value produces a rejected result. Neither exposes a successful answer.\n\nThis is the runtime harness, not the development harness. The development harness consists of repository instructions, tests, reviews and CI checks. The two complement each other: the runtime controls operations, while the development process controls changes to those operations. Neither a prompt nor a reviewer model can replace an actual permission boundary. In a larger application, define the trust boundary explicitly: the model proposes actions, authenticated application code authorizes them, and a separately scoped identity performs them."
    ],
    [
      "3. Set up the local project",
      "Use Python 3.12 or newer; the reference was executed with Python 3.13.5. No third-party libraries are required. Download the two companion source files below, place them in the same directory, and open a terminal there. Run python -m unittest -v, followed by python core.py. On systems where Python 3 is invoked as python3, substitute that command.\n\nThe implementation is intentionally dependency-free so the first lesson is about control flow rather than cloud configuration. There are no API keys, model calls or paid services. The synthetic dataset is embedded in the reference code. The local demo therefore does not incur model or cloud charges. Read core.py before running the example: Request defines the proposed operation; Harness.run implements the execution boundary; revenue is the reference tool; test_core.py exercises the intended behavior."
    ],
    [
      "4. Learn: make context explicit",
      "The request contract contains a tool name and a country. The dataset and permitted operation are explicitly defined in code. The model, once connected, will not need to infer which operation is available or invent the metric definition. In a larger project, the same knowledge should become a versioned metric catalog and a trusted skill registry.\n\nA useful development skill describes when it should be activated, which data is authoritative, what tools are permitted, which tests must be run and what failure behavior is expected. Load only relevant skills instead of filling every prompt with all available documentation. Skill text is guidance, however; it is not an authorization mechanism. External retrieved text must be treated as data rather than privileged instructions. A repository can keep these definitions in AGENTS.md, individual SKILL.md files, architecture decision records and explicit test fixtures. These files are a proposed extension, not functionality implemented in this two-file example."
    ],
    [
      "5. Guard: enforce the boundary before execution",
      "Harness.run checks the number of attempted requests, the exact tool name and the permitted country before invoking the tool. A denied operation is recorded and terminates the task. This illustrates default-deny behavior: anything other than the explicitly supported tool is rejected. The test for an unauthorized tool also confirms that the injected tool function was never called.\n\nThis is not a general-purpose sandbox. Python callers are trusted, the input is a typed in-process object rather than a validated network payload, and the budget counts tool requests rather than tokens or money. The caller must pass a finite sequence of Request objects and a trusted tool implementation. A production adapter must validate untrusted JSON, enforce authenticated authorization and apply independent database permissions. For BigQuery, use narrowly scoped IAM, read-only authorized datasets, dry runs and maximum_bytes_billed. A dry run is an estimate, not an authorization decision.\n\nA budget denial does not undo earlier successful tool calls. The sample is safe to demonstrate because its operation is read-only. Workflows with side effects require idempotency, approval, transaction boundaries or compensating actions. Do not rely on an agent to remember these restrictions."
    ],
    [
      "6. Review: verify the output before returning it",
      "The reference harness computes the expected value from the fixed synthetic data and compares it with the tool output. It requires the returned value to be an integer number of cents. If a deliberately faulty tool returns one cent for German revenue, the harness rejects the result and withholds the answer. This provides a concrete demonstration of an output gate rather than a second model merely agreeing with the first.\n\nThe verifier shares the fixture with the reference tool and is not an independently maintained accounting source. It can detect injected incorrect outputs but cannot prove that the underlying dataset or metric definition is correct. In real systems, independent reconciliation against approved business definitions, controlled queries and source-system totals is required. A second model may review ambiguity or presentation, but should not be the sole verifier of financial or analytical arithmetic.\n\nVerification should be tied to the type of task. A tracking deployment requires network and consent evidence; a warehouse transformation requires schema and reconciliation evidence; a generated document may require source attribution and semantic review. Define the relevant evidence before implementing the agent."
    ],
    [
      "7. Score: run the regression suite",
      "The seven automated tests cover correct revenue, a denied tool, an invalid country, budget exhaustion, a wrong tool result, a tool exception and an empty request. All seven passed in the local Python 3.13.5 execution. Run the tests yourself after downloading the files; the test runner should report Ran 7 tests and OK.\n\nThe tests are deterministic unit tests of the reference harness. They are not an LLM benchmark, a security certification or proof of production readiness. A future benchmark should hold the model, dataset and task definitions constant while comparing a constrained agent and a baseline in an isolated environment. Report correctness, false rejection, unauthorized execution, latency and cost separately. Repeated trials are necessary because real model outputs vary.\n\nWhen extending the example, write the acceptance test before implementing the feature. Run it against the previous version to confirm that it detects the missing behavior. Implement the change, run the regression suite and review the diff. Protect acceptance criteria in CI rather than allowing a coding agent to weaken tests simply to obtain a successful build."
    ],
    [
      "8. Inspect the result and failure behavior",
      "The demo returns a JSON object with a generated trace_id, status, answer, events and latency_ms. For the German example the answer contains country DE, revenue_eur 200.5 and source synthetic-v1. The status is verified. The events contain an allow decision and a successful verification. The identifier and timing vary with each run; the revenue does not.\n\nThe amount is serialized as a decimal string without fixed two-place formatting. This is equivalent to 200.50 euros, but a production currency contract should specify the display format and currency explicitly. Failure responses have answer set to null. The sample suppresses the raw exception message and records only its type. In a real deployment, sanitized diagnostic logs must be available to authorized operators without leaking sensitive information.\n\nTry changing the request country to XX or the tool name to delete, then run core.py again. Expect rejected rather than verified. Restore the original code and run the test suite. For a multi-request sequence, this minimal harness returns the final verified result only; it is not a general workflow engine or aggregation mechanism."
    ],
    [
      "9. Observability and resource controls",
      "A trace identifier and stage events are useful first steps, but they are not yet distributed tracing. The sample records overall elapsed time using a monotonic performance counter. It does not collect model tokens, database bytes, per-stage spans or actual billing data. Those are future instrumentation tasks.\n\nThe next implementation should propagate the trace context through the model, tool gateway and verification stages using OpenTelemetry. Record tool name, policy outcome, latency and resource usage while avoiding raw prompts and confidential data by default. Track cost per verified task, not just cost per model request. Reserve resource budgets before a call and reconcile estimates against provider-reported usage afterwards. Do not equate an estimated budget with a hard billing guarantee.\n\nTimeouts and cancellation need separate treatment. A maximum number of calls does not guarantee a maximum execution duration, and retries can cause duplicate effects. Use explicit deadlines, bounded retries for transient errors, and idempotency where writes are involved. The local reference does not implement these mechanisms."
    ],
    [
      "10. What to build next",
      "Connect a real model through a narrowly defined adapter that converts proposed tool calls into validated requests. Google ADK is a candidate for orchestration; consult its current documentation before selecting a version and integration interface. Add an independently permissioned BigQuery adapter, schema and metric contracts, content screening such as Model Armor, OpenTelemetry spans and a reproducible agent evaluation suite. Content screening is complementary to IAM and policy enforcement, not a replacement.\n\nThe first milestone is complete when the reference code and tests run locally. Production deployment, model evaluations, prompt injection defenses, persistent state, concurrency controls, timeouts, retries and cost accounting remain outside the scope of this tutorial. Do not deploy this reference harness as an exposed service. Part II is planned to address those boundaries through a real model and cloud integration, with measured results rather than invented improvements.\n\nThe framework should evolve in response to real use cases. A verified analytics application can provide a concrete test of metric contracts and result reconciliation. A tracking governance application can exercise approvals and controlled deployment. A data quality application can exercise freshness, anomalies and evidence-backed failure diagnosis. Start with one use case rather than introducing a multi-agent architecture without demonstrated need."
    ],
    [
      "Conclusion",
      "The central lesson is that the model proposes actions, while the surrounding system decides which actions may execute and whether the resulting evidence is sufficient. Start with a small deterministic contract. Make failure visible. Add model intelligence only where it creates value. Expand the harness when a concrete use case and its acceptance tests demand it.\n\nThis approach avoids building a large framework before it has a customer or a real problem. Agentic Core is intended to evolve through practical applications in verified analytics, tracking governance and data quality. The reference implementation is a starting point for that work, not a claim that the broader architecture has already been delivered."
    ]
  ]
},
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
function footer(base){return '<footer class="site-footer"><div class="site-container footer-top"><div><a class="brand" href="'+path('',base)+'"><img class="brand-icon" src="'+path('favicon.svg',base)+'?v=3" width="28" height="28" alt="" aria-hidden="true"/><strong>Mayo Racek</strong></a><p>Data engineering, analytics and AI.</p></div><div class="footer-links"><a href="'+path('about/',base)+'">About</a><a href="'+path('blog/',base)+'">Blog</a><a href="'+path('resume/',base)+'">Resume</a><a href="'+path('contact/',base)+'">Contact</a></div><div class="footer-social">'+socialLinks('footer')+'</div></div><div class="site-container footer-bottom"><span>© '+new Date().getFullYear()+' Mayo Racek</span><span>Based in Slovakia · Working internationally</span></div></footer>';}
function shell({title,description,body,active='home',base='/',canonical='',og='website'}){
  const fullTitle= title==='Home'?'Mayo Racek | Data Engineering, Analytics & AI Blog':`${title} | Mayo Racek`;
  const metaDesc=description||'Notes and technical articles by Mayo Racek on data engineering, measurement, analytics and responsible AI.';
  const fullUrl=`https://mayoracek.com${title==='Page not found'?'/404/':canonical||'/'}`;
  const noindex = title==='Page not found';
  const pagePath = title==='Page not found'?'/404/':canonical||'/';
  const segments = pagePath.split('/').filter(Boolean);
  const pageType = title==='Page not found' ? 'notFound' : !segments.length ? 'home' : segments[0] === 'blog' && segments.length > 1 ? 'article' : segments[0];
  const pageEvent = {event:'pageViewed',schemaVersion:'1.1.0',page:{pageType,pagePath,pageTitle:title,language:'en',canonicalUrl:fullUrl},activity:{name:'viewPage',category:'navigation',status:'observed'}};
  // Data layer messages remain local until a separately governed collection integration is added.
  const dataLayerInit = '<script>window.dataLayer=window.dataLayer||[];window.dataLayer.push('+JSON.stringify(pageEvent).replace(/</g,'\\u003c')+');</script>';
  const homeUrl='https://mayoracek.com/';
  const personId=homeUrl+'#person';
  const structured=[{
    '@type':'Person','@id':personId,name:profile.name,url:homeUrl,jobTitle:profile.role,
    sameAs:socialProfiles.map(item=>item[3]),
    knowsAbout:['Data engineering','Digital measurement','BigQuery','Analytics engineering','Artificial intelligence','Agentic automation']
  }];
  if(canonical==='/' || canonical==='')structured.push({'@type':'WebSite','@id':homeUrl+'#website',url:homeUrl,name:'Mayo Racek',inLanguage:'en'});
  if(canonical==='/about/')structured.push({'@type':'ProfilePage',name:'About Mayo Racek',url:fullUrl,mainEntity:{'@id':personId}});
  if(canonical==='/blog/')structured.push({'@type':'CollectionPage','@id':fullUrl+'#collection',url:fullUrl,name:'Blog',inLanguage:'en',mainEntity:{'@type':'ItemList',itemListElement:posts.map((p,i)=>({'@type':'ListItem',position:i+1,url:homeUrl+'blog/'+p.slug+'/'}))}});
  const article=posts.find(item=>canonical==='/blog/'+item.slug+'/');
  if(article){
    structured.push({'@type':'Article',headline:article.title,description:article.excerpt,mainEntityOfPage:fullUrl,
      inLanguage:'en',author:{'@id':personId},publisher:{'@id':personId},articleSection:article.category});
    structured.push({'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Home',item:homeUrl},
      {'@type':'ListItem',position:2,name:'Blog',item:homeUrl+'blog/'},
      {'@type':'ListItem',position:3,name:article.title,item:fullUrl}
    ]});
  }
  const jsonLd='<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':structured}).replace(/</g,'\\u003c')+'</script>';
  const heroImagePreload=title==='Home'?'<link rel="preload" as="image" href="'+path('mayo-portrait-cropped.webp',base)+'" fetchpriority="high"/>':'';

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/><meta name="color-scheme" content="dark"/><meta name="theme-color" content="#191B1F"/><meta name="description" content="${esc(metaDesc)}"/>${noindex?'<meta name="robots" content="noindex, follow"/>':''}<meta property="og:type" content="${esc(og)}"/><meta property="og:title" content="${esc(fullTitle)}"/><meta property="og:description" content="${esc(metaDesc)}"/><meta property="og:url" content="${esc(fullUrl)}"/><link rel="canonical" href="${esc(fullUrl)}"/>${heroImagePreload}<meta name="twitter:card" content="summary"/><meta name="twitter:creator" content="@MayoRacek"/>${jsonLd}${dataLayerInit}<link rel="icon" href="${path('favicon.svg',base)}?v=3" type="image/svg+xml"/><link rel="stylesheet" href="${path('styles.css',base)}"/><title>${esc(fullTitle)}</title></head><body><a class="skip-link" href="#main-content">Skip to content</a>${header(active,base)}<main id="main-content">${body}</main>${footer(base)}<script defer src="${path('site-analytics.js',base)}"></script><script>(function(){const b=document.querySelector('.menu-toggle');const n=document.querySelector('.site-nav');if(b&&n){const close=()=>{b.setAttribute('aria-expanded','false');n.classList.remove('open')};b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));n.classList.toggle('open',open)});n.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();b.focus()}});document.addEventListener('click',e=>{if(!b.contains(e.target)&&!n.contains(e.target))close()})}})();</script></body></html>`;
}

export const articlePreviews = [
 {category:'Measurement architecture', title:'Designing a measurement framework that works', excerpt:'A preview of an upcoming article about business goals, event contracts and reliable measurement.'},
 {category:'Data engineering', title:'Building reliable data pipelines with BigQuery', excerpt:'A preview of an upcoming article on data modelling, quality checks and operational reliability.'},
 {category:'Applied AI solutions', title:'How to evaluate AI agents before production', excerpt:'A preview of an upcoming article about evaluation, permissions, observability and cost.'}
];
function previewCard(p){
 return '<section class="post-card post-preview" data-nosnippet><div class="post-topline"><span>'+esc(p.category)+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.excerpt)+'</p><span class="preview-label">Article preview · Coming soon</span></section>';
}

function postCard(p,base){return `<a class="post-card" data-track-event="articleSelected" data-track-location="blogGrid" data-track-id="${esc(p.slug)}" href="${path(`blog/${p.slug}/`,base)}"><div class="post-topline"><span>${esc(p.category)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><span class="card-link">Read the article <span aria-hidden="true">↗</span></span></a>`;}
export function renderHome(base='/'){
 const hero='<section class="hero"><div class="hero-shine hero-shine-a"></div><div class="hero-shine hero-shine-b"></div><div class="site-container hero-grid"><div class="hero-copy"><div class="eyebrow"><span class="eyebrow-rule"></span>MEASUREMENT ARCHITECTURE <span class="mid-dot">·</span> DATA ENGINEERING <span class="mid-dot">·</span> APPLIED AI SOLUTIONS</div><h1><span class="headline-desktop">Engineering data for an <em>AI-driven world.</em></span><span class="headline-mobile">Engineering data for an <em>AI-driven world.</em></span></h1><p class="hero-intro">I help businesses build reliable measurement architectures, scalable data pipelines and practical AI solutions. I write about the technologies, challenges and engineering principles behind them.</p><div class="hero-actions"><a class="btn btn-primary" data-track-event="ctaClicked" data-track-id="heroReadBlog" data-track-location="hero" href="'+path('blog/',base)+'">Read my blog <span aria-hidden="true">↗</span></a><a class="btn btn-outline" data-track-event="ctaClicked" data-track-id="heroAboutMe" data-track-location="hero" href="'+path('about/',base)+'">About me <span aria-hidden="true">↗</span></a></div><div class="hero-signoff"><span class="little-line"></span><p>17+ years in data and analytics.</p></div></div><div class="hero-visual" aria-label="Portrait of Mayo Racek"><div class="orb orb-a"></div><div class="orb orb-b"></div><div class="portrait-orbit orbit-one"></div><div class="portrait-orbit orbit-two"></div><div class="portrait-floor"></div><img class="portrait" src="'+path('mayo-portrait-cropped.webp',base)+'" width="415" height="643" fetchpriority="high" decoding="async" alt="Mayo Racek, data engineer and writer"/></div></div><div class="hero-bottom-fade"></div></section>';
 const writing='<section class="section home-writing" aria-labelledby="latest-writing-title"><div class="site-container"><div class="section-head"><h2 id="latest-writing-title">Latest from my blog</h2></div><div class="post-grid">'+posts.slice(0,3).map(p=>postCard(p,base)).join('')+articlePreviews.slice(0,Math.max(0,3-posts.length)).map(previewCard).join('')+'</div>'+(posts.length+articlePreviews.length>3?'<a class="text-link home-writing-all" data-track-event="ctaClicked" data-track-id="homeAllArticles" data-track-location="homeWriting" href="'+path('blog/',base)+'">All articles <span aria-hidden="true">↗</span></a>':'')+'</div></section>';
 return shell({title:'Home',description:'Mayo Racek designs measurement architectures, scalable data pipelines and applied AI solutions, and writes about the engineering principles behind them.',body:hero+writing,active:'home',base,canonical:'/'});
}
export function renderBlog(base='/'){
 const body=`<section class="page-hero small-hero"><div class="site-container"><h1>Blog</h1></div></section><section class="section blog-listing"><div class="site-container"><div class="post-grid">${posts.map(x=>postCard(x,base)).join('')}${articlePreviews.map(previewCard).join('')}</div></div></section>`;
 return shell({title:'Blog',description:'Practical articles on measurement, cloud data engineering and trustworthy AI systems by Mayo Racek.',body,active:'blog',base,canonical:'/blog/'});
}
export function renderPost(slug,base='/'){
 const p=posts.find(item=>item.slug===slug);
 if(!p)throw new Error('Unknown post '+slug);
 const sections=p.sections.map(([heading,paragraph])=>{
  const anchor=heading.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-');
  const paragraphs=String(paragraph).split(/\n\s*\n/).filter(Boolean).map(text=>'<p>'+esc(text.trim())+'</p>').join('');
  return '<section class="blog-article-section" aria-labelledby="'+esc(anchor)+'"><h2 id="'+esc(anchor)+'">'+esc(heading)+'</h2>'+paragraphs+'</section>';
 }).join('');
 const articleHeader='<header class="blog-article-header"><div class="site-container"><a class="back-link" href="'+path('blog/',base)+'">← Back to the blog</a><p class="blog-article-category">'+esc(p.category)+'</p><h1>'+esc(p.title)+'</h1><p class="blog-article-deck">'+esc(p.excerpt)+'</p><p class="blog-article-byline">By <strong>Mayo Racek</strong></p></div></header>';
 const downloads=p.slug==='agentic-core-building-a-reliable-agent-harness'?'<section class="blog-article-section"><h2>Reference source files and commands</h2><p><a class="text-link" href="'+path('downloads/agentic-core/core.py',base)+'" download>Download core.py</a> · <a class="text-link" href="'+path('downloads/agentic-core/test_core.py',base)+'" download>Download test_core.py</a></p><pre style="overflow-x:auto;white-space:pre;padding:1rem;border:1px solid #555;border-radius:8px"><code>python -m unittest -v\npython core.py</code></pre><h2>References and further reading</h2><p>'+external('https://youtu.be/BKVDdL1InsA','Google engineering video')+' · '+external('https://adk.dev/','Google ADK')+' · '+external('https://opentelemetry.io/docs/','OpenTelemetry')+'</p></section>':'';
 const articleBody='<div class="site-container"><div class="blog-article-content">'+sections+downloads+'<footer class="blog-article-footer"><a class="text-link" href="'+path('blog/',base)+'">← Back to the blog</a></footer></div></div>';
 return shell({title:p.title,description:p.excerpt,body:'<article class="blog-article">'+articleHeader+articleBody+'</article>',active:'blog',base,canonical:'/blog/'+slug+'/',og:'article'});
}

export function renderAbout(base='/'){
 const hero='<section class="page-hero about-hero about-new"><div class="site-container about-hero-grid"><div class="about-new-copy"><span class="kicker">ABOUT ME</span><h1>Hi, I’m <em>Mayo.</em></h1><p>I am a data and AI solutions architect based in Slovakia, working with international teams. My focus is designing data systems that businesses can rely on.</p><p>I started this blog to share my experience, explore new ideas and learn from others working in data and AI.</p><div class="hero-actions"><a class="btn btn-primary" data-track-event="resumeDownloadClicked" data-track-id="aboutDownloadResume" data-track-location="aboutHero" href="'+path('Mayo_Racek_CV.pdf',base)+'" download="Mayo_Racek_CV.pdf">Download My CV <span aria-hidden="true">↓</span></a><a class="btn btn-outline" href="'+path('resume/',base)+'">View My Experience <span aria-hidden="true">↗</span></a></div></div><div class="about-photo"><img src="'+path('mayo-portrait-cropped.webp',base)+'" alt="Portrait of Mayo Racek" width="415" height="643"/></div></div></section>';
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
 const hero='<section class="resume-v2-hero"><div class="site-container resume-v2-hero-inner"><div class="resume-v2-copy"><span class="kicker">PROFESSIONAL RESUME</span><h1>Mayo Racek</h1><p class="resume-v2-role">Data &amp; AI Solutions Architect</p><p class="resume-v2-intro">Data and analytics consultant with experience in measurement architecture, cloud data engineering and analytics. Six years supporting global analytics for a Fortune 200 organization through consulting.</p><div class="resume-v2-meta"><span>17+ years in data and analytics</span><span>Slovakia · International collaboration</span></div><div class="hero-actions"><a class="btn btn-primary" data-track-event="resumeDownloadClicked" data-track-id="resumeHeroDownload" data-track-location="resumeHero" href="'+path('Mayo_Racek_CV.pdf',base)+'" download="Mayo_Racek_CV.pdf">Download Resume (PDF) <span aria-hidden="true">↓</span></a><a class="btn btn-outline" href="'+profile.linkedin+'" target="_blank" rel="noopener noreferrer">LinkedIn Profile <span aria-hidden="true">↗</span></a></div></div><div class="resume-v2-photo"><img src="'+path('mayo-portrait-cropped.webp',base)+'" alt="Portrait of Mayo Racek" width="415" height="643"/></div></div></section>';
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
