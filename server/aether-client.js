// Server GTM Client Template code. Permissions and preview steps in README.md.
const path = require('getRequestPath');
const method = require('getRequestMethod');
const body = require('getRequestBody');
const claim = require('claimRequest');
const status = require('setResponseStatus');
const reply = require('returnResponse');
const run = require('runContainer');
const type = require('getType');
const json = require('JSON');
const regex = require('createRegex');
const matches = require('testRegex');
if (path() !== '/e') return;
claim();
function finish(code) {
  status(code);
  reply();
}
if (method() !== 'POST') return finish(405);
const raw = body();
if (!raw || raw.length > 32768) return finish(400);
const batch = json.parse(raw);
if (type(batch) !== 'object' || batch.v !== 1 || batch.sdk !== '0.2.0') return finish(400);
if (batch.consent !== ',C0001,C0002,') return finish(403);
const valid = (rule, value) => type(value) === 'string' && matches(rule,value);
const id = regex('^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$');
const route = regex('^/(about/|contact/|resume/|blog/([a-z0-9-]+/)?|other)?$');
const token = regex('^[a-zA-Z0-9._:-]{1,64}$');
if (!valid(id,batch.aid) || !valid(id,batch.sid) || !batch.page || !valid(route,batch.page.path)) return finish(400);
const allowed = [
    'pageViewed', 'consentUpdated', 'pageEngagement',
    'navigationClicked', 'navigationMenuOpened', 'ctaClicked', 'serviceSelected', 'articleSelected',
    'labProjectSelected', 'contentLinkClicked', 'socialLinkClicked', 'contactMethodSelected',
    'projectBriefStarted', 'projectBriefNeedSelected', 'projectBriefEmailPrepared', 'projectBriefCopied',
    'lifecycleStepSelected', 'resumeDownloadClicked', 'articleReadingStarted', 'articleReadingCompleted', 'codeCopied', 'xrayOpened', 'diagramViewed', 'githubRepositoryOpened', 'relatedArticleSelected'
  ];
const events = batch.events;
if (type(events) !== 'array' || !events.length || events.length > 10) return finish(400);
const output = [];
const seen = [];
for (let i = 0; i < events.length; i++) {
  const item = events[i];
  if (!item || allowed.indexOf(item.name) < 0 || !valid(id,item.event_id) || seen.indexOf(item.event_id) >= 0) return finish(400);
  seen.push(item.event_id);
  const event = {
    event_name: item.name === 'pageViewed' ? 'page_view' : item.name,
    event_id: item.event_id, client_id: batch.aid, aether_session_id: batch.sid,
    page_location: 'https://www.mayoracek.com' + batch.page.path,
    aether_analytics: true
  };
  const fields = item.data && item.data.interaction;
  if (fields) {
    if (valid(token,fields.actionId)) event.action_id = fields.actionId;
    if (valid(token,fields.actionLocation)) event.action_location = fields.actionLocation;
  }
  if (item.name === 'pageEngagement') {
    const stats = item.data && item.data.engagement;
    if (!stats || type(stats.engagedMs) !== 'number' || stats.engagedMs < 0 || stats.engagedMs > 86400000 ||
        type(stats.maxScrollPct) !== 'number' || stats.maxScrollPct < 0 || stats.maxScrollPct > 100) return finish(400);
    event.active_ms = stats.engagedMs;
    event.max_scroll_pct = stats.maxScrollPct;
  }
  output.push(event);
}
let pending = output.length;
output.forEach(event => run(event, () => {
  pending--;
  if (!pending) finish(204);
}));
