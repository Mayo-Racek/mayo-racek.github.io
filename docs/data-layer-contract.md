# First-party data layer: what visitors do on mayoracek.com

**Contract:** v1.1.0, unchanged event names and existing fields.  
**Enhancement:** each event now has an additional, optional \`activity\` object describing its purpose in plain camelCase terms. This is a backward-compatible addition; existing GTM/data-layer listeners that use \`event\`, \`page\` or \`interaction\` can keep their paths.  
**Status:** browser-only queue; no GA4, GTM, cookies, visitor identifiers, persistence or external analytics requests configured.  
**Code:** \`src/lib/site.mjs\`, \`public/site-analytics.js\`, \`public/intake.js\`.

## The questions an event should answer

1. **What happened?** \`event\`: a past-tense, camelCase event such as \`articleSelected\`.
2. **What was the visitor trying to do?** \`activity.name\`: a specific verb phrase such as \`openArticle\` or \`readBlog\`.
3. **What part of the journey is this?** \`activity.category\`: \`navigation\`, \`reading\`, \`profile\` or \`contact\`.
4. **What actually occurred?** \`activity.status\`: \`intent\`, \`observed\`, \`opened\`, \`started\`, \`selected\`, \`prepared\`, or \`copied\` (only as appropriate).
5. **Which element / page?** The existing \`interaction.actionId\`, \`interaction.actionLocation\`, \`interaction.targetPath\`, \`interaction.contentType\`, \`interaction.contentId\`, \`interaction.formId\` and \`page\` fields.

**Important:** A click is **intent**, not proof that navigation, a PDF download or an email send finished. \`projectBriefEmailPrepared\` is **not** a lead submission. The website has no contact backend.

## Real examples

### Page viewed

One event per full HTML page load. The \`page\` object is unchanged:

~~~js
window.dataLayer.push({
  event: 'pageViewed',
  schemaVersion: '1.1.0',
  page: {
    pageType: 'article',
    pagePath: '/blog/verified-analytics-from-event-to-metric/',
    pageTitle: 'Verified Analytics 1/3 — When conversational analytics helps',
    language: 'en',
    canonicalUrl: 'https://www.mayoracek.com/blog/verified-analytics-from-event-to-metric/'
  },
  activity: {
    name: 'viewPage',
    category: 'navigation',
    status: 'observed'
  }
});
~~~

### Article card selected

~~~js
window.dataLayer.push({
  event: 'articleSelected',
  schemaVersion: '1.1.0',
  interaction: {
    actionId: 'verified-analytics-from-event-to-metric',
    actionLocation: 'blogGrid',
    targetPath: '/blog/verified-analytics-from-event-to-metric/',
    contentType: 'article',
    contentId: 'verified-analytics-from-event-to-metric',
    formId: null
  },
  activity: {
    name: 'openArticle',
    category: 'reading',
    status: 'intent'
  }
});
~~~

### Contact topic selected (not the visitor's message)

~~~js
window.dataLayer.push({
  event: 'projectBriefNeedSelected',
  schemaVersion: '1.1.0',
  interaction: {
    actionId: 'other',
    actionLocation: 'projectBriefForm',
    targetPath: null,
    contentType: null,
    contentId: null,
    formId: 'projectBrief'
  },
  activity: {
    name: 'chooseContactTopic',
    category: 'contact',
    status: 'selected'
  }
});
~~~

The contact dropdown labels have changed to suit the blog, but the stored codes **remain** \`collect\`, \`connect\`, \`activate\`, \`unsure\`, \`other\`. The text field, email subject, recipient details, names, email body and all other free text are excluded from the data layer.

## Event catalog

| Event | Human-readable activity | Category / status | Where it happens |
| --- | --- | --- | --- |
| \`pageViewed\` | \`viewPage\` | navigation / observed | Every HTML page, once |
| \`navigationClicked\` | \`navigateSite\` | navigation / intent | Header, footer and logo navigation |
| \`navigationMenuOpened\` | \`openMenu\` | navigation / opened | Mobile menu opens, not closes |
| \`ctaClicked\` | \`readBlog\`, \`readAbout\`, \`browseArticles\`, or \`followLink\` | navigation / intent | Hero, article list and other action links |
| \`articleSelected\` | \`openArticle\` | reading / intent | Published article card |
| \`contentLinkClicked\` | \`followContentLink\` | reading / intent | Other content links |
| \`socialLinkClicked\` | \`openSocialProfile\` | profile / intent | Footer social profiles |
| \`resumeDownloadClicked\` | \`downloadResume\` | profile / intent | Explicitly tracked CV PDF links |
| \`contactMethodSelected\` | \`chooseContactMethod\` | contact / intent | Direct email link |
| \`projectBriefStarted\` | \`startContactMessage\` | contact / started | First focus in Contact form |
| \`projectBriefNeedSelected\` | \`chooseContactTopic\` | contact / selected | Dropdown selection, approved code only |
| \`projectBriefEmailPrepared\` | \`prepareContactEmail\` | contact / prepared | Valid form creates a mailto draft |
| \`projectBriefCopied\` | \`copyContactMessage\` | contact / copied | Successful clipboard copy |
| \`serviceSelected\` | \`exploreService\` | navigation / intent | Retired service UI; retained for compatibility |
| \`lifecycleStepSelected\` | \`exploreDataLifecycle\` | navigation / selected | Retired lifecycle UI; retained for compatibility |
| \`labProjectSelected\` | \`exploreLabProject\` | navigation / intent | Retired lab UI; retained for compatibility |

**Compatibility update (24 November 2026):** The Contact page now has a single **Send Message** button that opens an email draft. There is no backend and the message is not sent by this website. `projectBriefEmailPrepared` still indicates *draft prepared*. The old `projectBriefCopied` event stays recognized for historical compatibility but is dormant because the Copy Message control was retired. New Contact social links use `socialLinkClicked` with `contentType='socialProfile'` and stable IDs `contactLinkedIn`, `contactGithub`, `contactX`. No visitor-entered text is collected. The browser favicon now uses an astronomy-inspired north-star emblem; it has no analytics behavior.

**Total: 16 recognized events**, one page event and 15 interaction events. The last three events are dormant on the current blog, not reused for unrelated activities.

### The meaning of an activity

An \`activity\` is a **controlled description of a visible visitor action**, not a business outcome, user profile, session identity or behavioral prediction. Values come from a fixed code map. They cannot contain what someone typed into the form.

The \`interaction\` object still contains all six fields, set to a stable value or null; GTM readers should scope values to the current event and not inherit old values that may persist in data-layer state.

## QA in the browser console

~~~js
// All events from the current schema
window.dataLayer.filter(item => item?.schemaVersion === '1.1.0');

// Read activity purpose without looking up generic event definitions
window.dataLayer
  .filter(item => item?.activity)
  .map(({ event, activity, interaction, page }) => ({
    event,
    activity: activity.name,
    category: activity.category,
    status: activity.status,
    target: interaction?.targetPath ?? page?.pagePath ?? null
  }));
~~~

Check: a home page view creates exactly one \`pageViewed\`; clicking **Read the Blog** produces \`ctaClicked\` with \`activity.name='readBlog'\`; choosing **Other** produces \`projectBriefNeedSelected\` with \`actionId='other'\` and no message text; preparing an email creates \`projectBriefEmailPrepared\` but never \`formSubmitted\` or \`generate_lead\`. Rejected/incomplete inputs must not produce success events. CV clicks are intent only.

## Privacy and future activation

There are no GA4/GTM tags, analytics network calls, marketing pixels, cookies, storage writes or visitor identifiers in this implementation. Event collection and consent requirements must be designed and tested **before** connecting a vendor.

If the contract is extended again, keep camelCase, document allowed values, differentiate intent from completed outcomes and avoid sensitive payloads. Do not silently reinterpret old events or change the contract to claim conversions that did not happen.

## X-ray: the visitor-facing data layer viewer

`public/xray.js` adds a "{ } dataLayer" button (and "See what this site tracks" in the footer) that opens a live, read-only panel of `window.dataLayer`.

- It wraps `dataLayer.push` only to observe; pushed objects are unchanged and the schema stays v1.1.0.
- "Highlight tracked elements" outlines links and form fields and shows, on hover, which event a click would raise. Labels come from the read-only `window.siteAnalytics.describe(link)`, which never pushes.
- No network requests, cookies or browser storage. When the panel is open and the visitor follows a same-site link, navigation waits 0.7 s so the event is visible, and the URL fragment (`#xray=eventName.actionId`, sanitised to `[A-Za-z0-9_-]`) re-opens the panel on the next page. Fragments are never sent to the server and are removed with `history.replaceState`.
- If a tag manager is added later, its own pushes (for example `gtag` arguments) will also appear in the panel.

## Consent (consent.js) and first-party measurement (aether.js)

Both are **off** until the collector is live (`measurement.enabled` in `src/lib/site.mjs`). With it off, no banner, cookie, SDK or request reaches the page; `check-release.mjs` enforces this. Local test build: `MR_MEASUREMENT=on MR_COLLECT_ENDPOINT=http://localhost:4330/e npm run build`.

### Consent groups and Google Consent Mode v2

| Group | Meaning | Consent Mode signals | Used now |
|---|---|---|---|
| C0001 | Strictly necessary (always on) | `security_storage` | yes: the `mr_consent` cookie |
| C0002 | Performance / analytics | `analytics_storage` | yes: aether.js |
| C0003 | Functional | `functionality_storage`, `personalization_storage` | no |
| C0004 | Targeting / advertising | `ad_storage`, `ad_user_data`, `ad_personalization` | no |

- An inline script in `<head>` runs before the page view: `gtag('consent','default', …all denied…, wait_for_update: 500)`, then `gtag('consent','update', …)` if a stored choice exists.
- Data layer events (consent schema 1.0.0):
  - `consentDefault` on every page: `consent.activeGroups` (OneTrust-style string, e.g. `,C0001,C0002,`), `consent.source` (`default` | `stored`).
  - `consentUpdated` after a choice: `consent.activeGroups`, `consent.action` (`acceptAll` | `rejectAll` | `custom`), `consent.source` (`banner` | `preferences`).
- Cookie `mr_consent` (strictly necessary, 180 days): `v` (consent version), `g` (granted groups), `t` (unix time). Raising `consentVersion` asks everyone again.
- Global Privacy Control keeps C0004 off.
- "Cookie settings" in the footer reopens the preferences at any time.

### aether.js

- Starts only when C0002 is granted, then replays the current page's allow-listed data layer events and observes new ones. When consent is withdrawn, it stops and deletes its cookies.
- Cookies after consent: `mr_aid` (random pseudonymous browser ID, 13 months) and `mr_sid` (session, 30 minutes sliding).
- Adds `pageEngagement` (engagement schema 1.0.0): `engagement.engagedMs` (Engaged Attention Time: visible, focused and active within the last 10 s) and `engagement.maxScrollPct`, sent on `pagehide`.
- Batches are sent with `navigator.sendBeacon` as `text/plain` JSON to the collector: `{v, sdk, aid, sid, newSession, sentAt, consent, page:{path, referrerHost, viewport, language}, events:[{name, ts, data}]}`. The referrer is reduced to an external host; same-site referrers are dropped.

