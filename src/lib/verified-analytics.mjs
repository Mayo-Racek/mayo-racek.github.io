import { code, fig, list, steps, table, note } from './articles.mjs';

const series = {
  name: 'Verified Analytics · A practical engineering series',
  parts: ['verified-analytics-from-event-to-metric', 'verified-analytics-evidence-backed-ai']
};
const dir = 'images/articles/verified-analytics/';
const figure = (file, alt, caption) => fig(dir + file, alt, caption, 1200, 720);

const measurement = {
  slug: series.parts[0],
  category: 'Measurement architecture',
  title: 'Verified Analytics: From Event to Metric',
  excerpt: 'Registrations fell 40%. Did the form break? Follow seven events across midnight, then test a reporting table in Dataform.',
  date: '2026-12-20',
  series,
  sections: [
    ['Two hundred missing registrations',
      "Imagine the message arriving on Monday morning. “We lost 200 registrations. Did the new form break?” I would start by asking for one more number. How many sessions did we have in each period?",
      "Here is the example we will work through. In the first period, 500 of 10,000 sessions included a registration. In the next, 300 of 6,000 did. The count fell 40%. The rate held at 5%. That changes where I would look first. It still tells me very little about whether the form works on a particular phone.",
      figure('measurement-chain.png', 'Six stages from business contract to data layer and GTM, GA4 export, BigQuery and Dataform, metric mart and consumption. Evidence is captured at every stage.', 'The verification chain. A downstream number inherits the limitations of every upstream boundary.'),
      note('What you can run today', 'Start with the seven events below. Python 3 and SQLite do all the work in memory. The optional BigQuery and Dataform sections need your own resources. All figures here are synthetic.')
    ],
    ['Seven events and a midnight crossing',
      'A visitor arrives ten seconds before midnight on Tuesday and registers one second into Wednesday. The confirmation fires twice. Another visitor happens to have the same numeric session ID. Which day gets the registration, and how many do we count?',
      'Open [Cloud Shell](https://shell.cloud.google.com/) or a Bash terminal with Python 3. Paste the whole block, including the last PY. This exercise uses no cloud API and writes no files.',
      code('bash', "python3 - <<'PY'\nimport sqlite3\n\n# Day, browser, session ID, event, timestamp in seconds.\nevents = [\n    ('Tue', 'A', 1, 'session_start', 86390),\n    ('Wed', 'A', 1, 'sign_up', 86401),\n    ('Wed', 'A', 1, 'sign_up', 86402),\n    ('Tue', 'B', 1, 'session_start', 300),\n    ('Wed', 'A', 2, 'session_start', 87000),\n    ('Wed', None, 2, 'sign_up', 87010),\n    ('Wed', 'C', 9, 'sign_up', 87100),\n]\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE events(day, browser, sid, name, ts)')\ndb.executemany('INSERT INTO events VALUES(?,?,?,?,?)', events)\nrows = db.execute(\"\"\"\nWITH starts AS (\n  SELECT browser, sid, MIN(ts) AS start_ts\n  FROM events WHERE name='session_start'\n    AND browser IS NOT NULL AND sid IS NOT NULL\n  GROUP BY browser, sid\n), sessions AS (\n  SELECT s.browser, s.sid, e.day,\n    MAX(CASE WHEN e.name='sign_up' AND e.ts>=s.start_ts\n             THEN 1 ELSE 0 END) OVER\n             (PARTITION BY s.browser,s.sid) AS registered,\n    e.ts, e.name, s.start_ts\n  FROM starts s JOIN events e USING(browser,sid)\n)\nSELECT day, COUNT(*), SUM(registered)\nFROM (SELECT DISTINCT browser,sid,day,registered FROM sessions\n      WHERE name='session_start' AND ts=start_ts)\nGROUP BY day ORDER BY day\n\"\"\").fetchall()\nassert rows == [('Tue', 2, 1), ('Wed', 1, 0)], rows\nfor day, sessions, converted in rows:\n    print(day, sessions, converted, f'{converted/sessions:.2%}')\nprint('Period', f'{sum(r[2] for r in rows)/sum(r[1] for r in rows):.2%}')\nPY\n", 'Run in Bash. Times are seconds from the beginning of Tuesday.'),
      'You should see Tuesday at 50%, Wednesday at 0% and the period at 33.33%. The session belongs to Tuesday. The repeated success counts once. Browser B has its own session. The last two events lack either a browser ID or an observed start, so neither earns a registration in this metric.',
      'Try averaging the two daily rates. You get 25%. That gives Wednesday as much weight as Tuesday, even though Tuesday had twice the traffic. Keep both counts in your reporting table. We will need them in Part 2.'
    ],
    ['What exactly are we counting?',
      'Imagine an online service that wants to measure its registration funnel. We first define the business fact: an account has been created successfully. The registration click, form submission and page refresh are different actions. A backend acknowledgment is preferable to a button click as an indication of success, but an analytics event emitted after that acknowledgment still represents observation, not an exhaustive accounting of all accounts.',
      table(['Contract field', 'Example definition'],
        ['Metric ID / version','observed_registration_rate / 1.0.0'],
        ['Business action','A successful registration observed during an eligible web session.'],
        ['Grain','One row per eligible session, grouped by the local date of its observed start.'],
        ['Denominator','Web sessions with an observed session_start, a nonempty browser ID and a session ID in one stream. Select by start date.'],
        ['Numerator','Eligible sessions with a sign_up at or after the observed start, within the scan window.'],
        ['Dimensions','Start date only in this example. Each additional breakdown needs a separate definition.'],
        ['Exclusions','Missing session identity, known test traffic, collection outside the approved purpose.'],
        ['Freshness','Previous-day export available; last 3 event dates may still be revised.'],
        ['Owner / change control','Analytics owner approves meaning; engineering owner approves implementation; changes version the contract.']),
      'This metric is not the number of registered accounts. A visitor may register twice in one session, or start registration on one device and finish on another. An account system, if authorized, is the source of truth for confirmed account creation. The behavioral metric is useful for funnel analysis precisely because its scope is narrower.',
      'Write down how time zones, missing IDs, duplicate events, internal traffic and cross-day sessions are handled before writing SQL. Never silently replace a session metric with a user metric when a stakeholder changes the wording of a request.'
    ],
    ['Make collection observable and consent-aware',
      'Push a single event and its relevant scoped properties after the application has confirmed the business action. Keep the data layer independent of the destination; GTM maps the application contract to GA4 or another permitted destination. Avoid scraping presentation text or assuming a thank-you page load proves success.',
      code('javascript', `
window.dataLayer = window.dataLayer || [];
// Called once after the server confirms account creation.
// No email, name, phone or raw account identifier.
function trackRegistrationSuccess() {
  window.dataLayer.push({
    event: "sign_up",
    method: "password",
    measurement_contract: "registration_v1"
  });
}
`, 'Illustrative data layer event. The GTM tag maps the approved properties and respects the applicable consent configuration.'),
      'Google documents [the data layer](https://developers.google.com/tag-platform/devguides/datalayer) and [consent mode for websites](https://developers.google.com/tag-platform/security/guides/consent). The default consent state must be established before affected tags execute; consent updates belong in the supported APIs or consent template. Basic and advanced consent implementations behave differently. Server-side tagging gives control over forwarding and data processing; it is not permission to bypass consent.',
      table(['Journey to test','Expected evidence'],
        ['Valid registration, granted consent','Exactly one intended application event and allowed request.'],
        ['Registration fails','No successful registration event.'],
        ['Double-click / refresh','No second successful business event.'],
        ['Consent denied or changed','Behavior matches the authorized implementation and destination policy.'],
        ['Navigation before response','Success is not inferred from the click; investigate delivery loss.'],
        ['Unexpected properties','No personal data or uncontrolled URL parameters are forwarded.']),
      'Record the application release, GTM container version and synthetic journey result. Use Tag Assistant, browser network inspection and the server preview where applicable. A preview proves a particular test journey, not complete production coverage. Test real production patterns with permitted synthetic traffic and monitor aggregated counts after release.'
    ],
    ['Check access before you query an export',
      'If you changed Google accounts, open Cloud Shell under the new login. Keep the old login available. An empty home directory tells you about this shell, not whether the warehouse still exists. Locate the project ID and dataset in BigQuery Explorer. The project that runs your query may differ from the one holding the data.',
      'Use an existing daily table you are authorized to read. This optional check reads dataset metadata and asks BigQuery to validate a query. It does not execute the query, set a default project or change permissions. Run it in an ordinary user session without service account impersonation.',
      code('bash', "(\n  set -euo pipefail\n  active=$(gcloud auth list --filter='status:ACTIVE' --format='value(account)')\n  printf 'Active identity: %s\\n' \"$active\"\n  read -rp 'Expected Google account email: ' expected\n  [[ -n \"$expected\" && \"$active\" == \"$expected\" ]] || {\n    echo 'Wrong active account. Stop here.'; exit 1;\n  }\n  read -rp 'BigQuery job project ID: ' job\n  read -rp 'GA4 export project ID: ' source\n  read -rp 'GA4 dataset (analytics_...): ' dataset\n  [[ \"$job\" =~ ^[a-z][a-z0-9-]+$ && \"$source\" =~ ^[a-z][a-z0-9-]+$ ]]\n  [[ \"$dataset\" =~ ^analytics_[0-9]+$ ]]\n  region=$(bq --project_id=\"$job\" --format=json show \"$source:$dataset\" |\n    python3 -c 'import json,sys; print(json.load(sys.stdin)[\"location\"])')\n  echo \"Export location: $region\"\n  read -rp 'Existing daily table suffix (YYYYMMDD): ' day\n  [[ \"$day\" =~ ^[0-9]{8}$ ]]\n  sql=\"SELECT COUNT(*) FROM \\`$source.$dataset.events_$day\\` WHERE event_name='sign_up'\"\n  bq --project_id=\"$job\" --location=\"$region\" query \\\n    --use_legacy_sql=false --dry_run \"$sql\"\n)\n", 'Cloud Shell preflight. Enter project IDs, not account names. Use a daily table, never an intraday suffix.'),
      'Look for the dataset location and a successful dry run. A zero-byte estimate can be valid. A failed metadata lookup means you should check the dataset ID and your access first. A jobs.create error points to the job project. A missing table can simply mean the export for that date has not arrived.',
      'See [Cloud Shell](https://docs.cloud.google.com/shell/docs/using-cloud-shell) and [BigQuery permissions](https://docs.cloud.google.com/bigquery/docs/access-control). A successful dry run covers this query only. Check billing, scheduled jobs and service identities separately before retiring an account.'
    ],
    ['Rebuild the session in BigQuery',
      'GA4 exports raw collected events into BigQuery. Daily export tables use the events_YYYYMMDD convention; streaming export uses intraday tables. Daily data can be updated as delayed events arrive for up to three days after the event date. Treat the current day as provisional rather than combining overlapping daily and intraday data without a replacement policy.',
      'The GA4 interface and raw export are not necessarily numerically identical. Reporting identity, modeling, attribution choices, thresholds and other processing can create legitimate differences. Read the official [export schema](https://support.google.com/analytics/answer/7029846?hl=en) and [Google’s explanation of UI versus export](https://developers.google.com/analytics/blog/2023/bigquery-vs-ui) before declaring an error.',
      'For a web example, the combination of user_pseudo_id and ga_session_id can identify an observed session within a property, provided both exist. Keep property or stream scope explicit when combining sources. Do not equate missing identity with a new user, and do not infer a person from a shared device.',
      'For the BigQuery editor, replace the example table path and all three dates in the query below. The cohort covers December 1 through 4. We also read December 5 to catch a late-night session that converts the next morning. A longer observation window may change the result. Inspect the estimate and set a maximum bytes billed limit before running a billable query.',
      code('sql', `
WITH events AS (
  SELECT
    user_pseudo_id, event_timestamp,
    (SELECT ep.value.int_value FROM UNNEST(event_params) ep
      WHERE ep.key = 'ga_session_id' LIMIT 1) AS sid,
    event_name,
    PARSE_DATE('%Y%m%d', event_date) AS event_day
  FROM \`your-project-id.analytics_123456.events_*\`
  WHERE _TABLE_SUFFIX BETWEEN '20261201' AND '20261205'
    AND REGEXP_CONTAINS(_TABLE_SUFFIX, r'^\\d{8}$')
    AND platform = 'WEB'
    AND event_name IN ('session_start', 'sign_up')
),
sessions AS (
  SELECT user_pseudo_id, sid,
    MIN(IF(event_name = 'session_start', event_day, NULL)) AS session_day,
    MIN(IF(event_name = 'session_start', event_timestamp, NULL)) AS first_start,
    MAX(IF(event_name = 'sign_up', event_timestamp, NULL)) AS last_signup
  FROM events
  WHERE NULLIF(TRIM(user_pseudo_id), '') IS NOT NULL AND sid IS NOT NULL
  GROUP BY user_pseudo_id, sid
), candidate AS (
  SELECT session_day,
    TO_JSON_STRING(STRUCT(user_pseudo_id, sid)) AS session_key,
    IFNULL(last_signup >= first_start, FALSE) AS registered
  FROM sessions
  WHERE session_day BETWEEN PARSE_DATE('%Y%m%d', '20261201')
                        AND DATE '2026-12-04'
)
SELECT session_day, COUNT(*) AS sessions,
  COUNTIF(registered) AS registration_sessions,
  SAFE_DIVIDE(COUNTIF(registered), COUNT(*)) AS registration_rate
FROM candidate
GROUP BY session_day
ORDER BY session_day;
`, 'Read-only GoogleSQL for one web stream. Replace the sample identifiers and dates first.'),
      'This simplified query assumes an eligible, single-property web stream and a stable export window. It does not filter test traffic, resolve cross-device identity, de-duplicate backend account creation, or count registrations lacking an observed session start. It deliberately collapses repeated sign_up events to one session flag. Production code must implement those contract rules and expose the excluded-record counts.',
      'For large properties materialize the session-level model, partition by session_day and recompute affected session keys when delayed events arrive. Rebuilding only yesterday’s output without looking across session boundaries can miss a conversion that arrived later.'
    ],
    ['What should stop a Dataform release?',
      "I keep one table at session level and a smaller one for reporting. If a browser session appears twice in the first table, I want the run to fail before the second table changes. Here is how to test that on three rows.",
      'For a first Dataform run, use a fresh development workspace targeting a disposable dataset in your own project. These actions create or replace tables and an assertion view. Check the assertion dataset too. The [Dataform quickstart](https://docs.cloud.google.com/dataform/docs/quickstart-create-workflow) covers initial setup. Check the compiled target names before running them. Never point this exercise at an existing reporting dataset.',
      'Create these three files under definitions in an initialized Dataform project. This first file uses the same three sessions as the Python exercise. It needs no GA4 export.',
      code('sql', `
config { type: "table" }
SELECT DATE '2026-12-01' AS session_day, 'A-1' AS session_key, TRUE AS registered
UNION ALL SELECT DATE '2026-12-01', 'B-1', FALSE
UNION ALL SELECT DATE '2026-12-02', 'A-2', FALSE
`, 'definitions/session_candidate.sqlx'),
      code('sql', `
config { type: "assertion" }
SELECT session_key, COUNT(*) AS n
FROM \${ref("session_candidate")}
GROUP BY session_key
HAVING session_key IS NULL OR COUNTIF(session_day IS NULL OR registered IS NULL) > 0 OR n != 1
`, 'definitions/assert_registration_sessions.sqlx · Each returned row fails the check.'),
      code('sql', `
config {
  type: "table",
  dependencies: ["assert_registration_sessions"]
}
SELECT session_day, COUNT(*) AS sessions,
       COUNTIF(registered) AS registration_sessions,
       SAFE_DIVIDE(COUNTIF(registered), COUNT(*)) AS registration_rate
FROM \${ref("session_candidate")}
GROUP BY session_day
`, 'definitions/registration_daily.sqlx · Publication depends on the assertion.'),
      'Run registration_daily with dependencies included. Expect two rows. December 1 has two sessions and one registration session. December 2 has one session and no registration sessions. Compare those rows with the Python output before connecting a real export.',
      'To test the guardrail on synthetic data, append UNION ALL SELECT DATE \'2026-12-02\', \'A-2\', FALSE to the original fixture and rerun with dependencies. The assertion should return that key and block the dependent action. Restore the query before continuing. An empty candidate can pass uniqueness, so require a separate coverage check before production. A day without a row is different from a confirmed day with zero sessions.',
      'To use the real data later, keep the config line of session_candidate.sqlx and replace the three synthetic rows with the BigQuery query above. Keep everything from WITH events through the closing parenthesis of candidate. Replace the final daily aggregation with SELECT session_day, session_key, registered FROM candidate. Omit the trailing semicolon. Use the export location and a restricted development dataset for these pseudonymous session keys.',
      'Dataform [assertions](https://docs.cloud.google.com/dataform/docs/test-data) check conditions such as non-null keys and uniqueness. Crucially, a failed assertion does not automatically stop every downstream action: configure [assertion dependencies](https://docs.cloud.google.com/dataform/docs/dependencies). Add completeness, freshness, range and source reconciliation checks as explicit gates. In production, build a versioned candidate, run all critical checks, then promote the validated snapshot or keep the last known good release. Schedule alerts on failure or missed freshness; a stale but labeled dashboard is preferable to a silently wrong one.',
      table(['Check','Policy'],
        ['Unique session key / valid dates','Critical: block publication.'],
        ['0 ≤ registrations ≤ sessions','Critical: block publication.'],
        ['Expected tables and watermark','Critical if the chosen period is incomplete.'],
        ['Unexpected unknown identity rate','Warn or block according to a documented threshold.'],
        ['Reconciliation against authorized source','Report matched, unmatched and expected consent-related differences.'],
        ['Volume anomaly','Investigate, not automatically reject a legitimate business change.'])
    ],
    ['What happened to the missing 200?',
      "Back to the Monday message. If nobody had changed the form and the rate had stayed at 5%, how many registration sessions would we expect from 6,000 eligible sessions? Exactly 300. That is what we saw.",
      figure('traffic-diagnosis.png', 'Previous period: 10,000 sessions, 500 registrations, 5 percent conversion. Current period: 6,000 sessions, 300 registrations, 5 percent conversion. Traffic and registrations both decline 40 percent.', 'Synthetic diagnostic example. The rate is unchanged even though registrations fall.'),
      "Here is the arithmetic I would put in the reply. We saw 4,000 fewer sessions. At the previous rate of 5%, that accounts for 200 fewer registration sessions. The remaining difference is zero. Now imagine mobile conversion fell while desktop improved enough to offset it. We would be looking at exactly the same total.",
      'Next compare like-for-like cohorts by acquisition, geography, device, browser and consent observability. Reconcile against independently confirmed accounts where permitted, review the release timeline, inspect identity coverage and validate export completeness. A metric change after a deployment is a clue, not proof of causation. If the observations are incomplete, label the answer accordingly.'
    ],
    ['What I keep with the report',
      'Every published metric release should carry a definition version, immutable source or snapshot reference where available, covered dates, timezone, export watermark, query or model fingerprint, execution timestamp, test outcomes and an owner. A BigQuery job ID helps trace execution but is not a permanent copy of the input; retained snapshots or versioned outputs are required for exact replay. Record changes to semantics separately from data refreshes.',
      steps('Choose one consequential business metric and agree its contract.', 'Test application-to-collection behavior with synthetic journeys and consent scenarios.', 'Build one read-only reference query, then a Dataform model with an explicit grain.', 'Create critical assertions, release gating and alerting.', 'Compare the validated metric with an authorized business source; label gaps.', 'Publish one stable interface used by the dashboard and, later, the conversational agent.'),
      "My reply would be short. “We saw 200 fewer sessions with a registration. The rate held at 5%. Before we change the form, I want to check mobile and desktop separately and compare the totals with confirmed accounts.”"
    ],
    ['Continue reading and documentation',
      'The second part turns this measurement foundation into a conversational system that answers from executed evidence, not plausible SQL or invented explanations: [Verified Analytics: Evidence-Backed AI](/blog/verified-analytics-evidence-backed-ai/).',
      list('[Google Tag Manager data layer](https://developers.google.com/tag-platform/devguides/datalayer)', '[Google consent mode](https://developers.google.com/tag-platform/security/guides/consent)', '[GA4 BigQuery export schema](https://support.google.com/analytics/answer/7029846?hl=en)', '[GA4 interface versus BigQuery export](https://developers.google.com/analytics/blog/2023/bigquery-vs-ui)', '[Dataform quality assertions](https://docs.cloud.google.com/dataform/docs/test-data)', '[Dataform dependency management](https://docs.cloud.google.com/dataform/docs/dependencies)', '[Related: Aria, a GTM change agent](/blog/aria-gtm-agent-without-production-access/)')
    ]
  ]
};

const conversational = {
  slug: series.parts[1],
  category: 'Applied AI solutions',
  title: 'Verified Analytics: Evidence-Backed AI',
  excerpt: 'Delete one day of data and watch a convincing answer fall apart. Build a Python check that catches the gap before an AI assistant explains it.',
  date: '2026-12-20',
  series,
  sections: [
    ['What the numbers can tell us',
      "“Why did registrations fall?” is a much harder question than “How far did they fall?” In our example the second question takes one division. The first might take a week of investigation. An assistant can answer both in a second. I want to know when it should stop.",
      "In [Part 1](/blog/verified-analytics-from-event-to-metric/) we counted sessions that included a successful registration. Here we will build the part of an analytics assistant I would test before connecting a model. Give it complete numbers and it should tell us what changed. Remove a day and it should tell us what it cannot see.",
      figure('agent-architecture.png', 'A user question is interpreted by a model, validated by a policy and metric registry, executed against an approved BigQuery mart, checked by a verifier and rendered as an answer with evidence. Failed checks lead to clarification or refusal.', 'The model interprets and explains; the deterministic controller enforces access, meaning and execution.')
    ],
    ['Try deleting Wednesday',
      'Paste this block into Bash in Cloud Shell or on your laptop. It runs on Python 3 alone. The four dates are synthetic. Each period has one busy day and one quieter day. We use the same totals as Part 1, split into daily rows so a missing day is easy to spot.',
      code('bash', "python3 - <<'PY'\nimport json\nfrom datetime import date, timedelta\n\ndef check(rows, start, end, finalized_through):\n    days = (end - start).days + 1\n    if not 1 <= days <= 90:\n        return {'status': 'refused', 'reason': 'date range'}\n    if end > finalized_through:\n        return {'status': 'incomplete', 'reason': 'freshness'}\n    expected = {start + timedelta(days=i) for i in range(days)}\n    if len(rows) != days or {r[0] for r in rows} != expected:\n        return {'status': 'incomplete', 'reason': 'coverage or duplicate'}\n    if any(type(n) is not int or type(k) is not int\n           or not 0 <= k <= n for _, n, k in rows):\n        return {'status': 'invalid', 'reason': 'counts'}\n    n = sum(r[1] for r in rows)\n    k = sum(r[2] for r in rows)\n    if n == 0:\n        return {'status': 'undefined', 'reason': 'zero sessions'}\n    return dict(status='verified', source='synthetic_release_001',\n                metric='observed_registration_rate', version='1.0.0',\n                start=str(start), end=str(end), sessions=n,\n                registration_sessions=k, rate=k/n)\n\na, b = date(2026, 12, 1), date(2026, 12, 2)\nc, d = date(2026, 12, 3), date(2026, 12, 4)\nprevious = [(a, 9000, 360), (b, 1000, 140)]\ncurrent = [(c, 5000, 200), (d, 1000, 100)]\np = check(previous, a, b, d)\nq = check(current, c, d, d)\nprint(json.dumps([p, q], indent=2))\nif p['status'] == q['status'] == 'verified':\n    print('Rate difference (pp)', round(100*(q['rate']-p['rate']), 2))\n    if p['registration_sessions']:\n        change = q['registration_sessions']/p['registration_sessions']-1\n        print('Change in registration sessions', f'{change:.0%}')\nfor sample, watermark in [(current[:1], d), (current, c),\n                           ([current[0]]*2, d), ([(c, 1, 2), current[1]], d),\n                           ([(c, 0, 0), (d, 0, 0)], d)]:\n    print(check(sample, c, d, watermark))\nPY\n", 'Local test of the arithmetic and refusal rules. No Google account, model or API key is required.'),
      'Both periods return 0.05. The rate changes by zero percentage points. Registration sessions fall 40%. The next five checks cover a missing day, a stale reporting cutoff, a duplicate date, more conversions than sessions and a zero denominator. None should return a rate.',
      'Try deleting the December 2 row from previous. December 1 alone has 360 registration sessions out of 9,000. That is a perfectly plausible 4%. It is also the wrong answer for a two-day question. The checker should return incomplete and skip the comparison.',
      'The cutoff here is an input. In production I would read it from a validated release record. Taking the latest date in the query result would let a partial delivery certify itself. This example tests arithmetic and coverage. It does not authenticate a user or call an AI model.'
    ],
    ['Which decisions belong to the model?',
      'The model should classify intent, extract dates and filters, ask clarifying questions and summarize verified data. It should not create new metric definitions, decide whether private data may be exposed, choose its own permissions or execute arbitrary SQL. These decisions belong to typed tools and reviewed, versioned configuration.',
      table(['Decision','Authority'],
        ['What is the user asking?','Model proposes metric and structured filters.'],
        ['Does this metric exist?','Registry validates metric ID and version.'],
        ['Can this user see the data?','Authenticated identity and server-side authorization.'],
        ['Which query runs?','Reviewed parameterized template; allowlisted objects.'],
        ['Are results fresh and valid?','Quality gate and execution controller.'],
        ['What numerical claim is allowed?','Verified result and deterministic claim arithmetic.'],
        ['How to phrase the answer?','Model; unsupported claims are rejected or rendered from a fixed template.']),
      'This is the same separation of responsibilities described in [the agent lifecycle article](/blog/how-i-build-ai-agents-i-can-trust/). A model can propose a tool call, but the tool must enforce its own rules. A system prompt is guidance, not access control.'
    ],
    ['Step 1 · Give the metric a version',
      'Put each metric in a registry consumed by the agent, dashboards and engineers. Do not expose every warehouse table to the model. A small registry makes ambiguity visible: when a user says registrations, do they mean successful accounts, observed sign_up events or registration sessions?',
      code('json', `
{
  "metric_id": "observed_registration_rate",
  "version": "1.0.0",
  "source": "reporting.registration_daily",
  "grain": "session_day",
  "numerator": "registration_sessions",
  "denominator": "sessions",
  "aggregation": "ratio_of_sums",
  "allowed_dimensions": ["session_day"],
  "allowed_filters": ["start_date", "end_date"],
  "max_date_range_days": 90,
  "timezone": "Europe/Bratislava",
  "freshness_policy": "finalized_dates_only",
  "owner": "measurement_team"
}
`, 'Illustrative registry entry. More dimensions require a compatible, validated grain and authorization.'),
      'Registration rate over a period is the sum of registration sessions divided by the sum of eligible sessions, not the arithmetic mean of daily rates. Store additive components and compute percentages at the requested grain. If a business stakeholder asks to segment by channel but the mart has no channel dimension, return an unsupported-dimension response rather than fabricating a breakdown.',
      "If we start counting confirmed accounts tomorrow, we have changed the question. Give that metric a separate name. If a delayed event arrives tomorrow, we have revised the data. Keep the definition and record the new release."
    ],
    ['Step 2 · Limit what the tool can run',
      'An agent framework can orchestrate the interaction, but the following structure is independent of the model vendor. The tool accepts a metric ID and dates. Only the application can select the SQL template. The application rejects invalid ranges and unsupported metrics before it queries the warehouse.',
      code('python', `
def answer_metric(request, principal):
    spec = registry.resolve(request.metric_id)
    policy.authorize(principal, spec, request.filters)
    validator.check(request, spec)
    release = releases.resolve_validated(spec, request)
    if not release.covers(request.date_range):
        return {"status": "incomplete", "reason": "coverage"}

    query, parameters = templates.compile(spec, request, release)
    estimate = warehouse.dry_run(query, parameters)
    if estimate.bytes_processed > policy.max_bytes:
        return {"status": "refused", "reason": "cost_budget"}

    result = warehouse.execute(
        query, parameters, maximum_bytes_billed=policy.max_bytes
    )
    bundle = verifier.check(result, spec, release, request)
    return bundle  # No free-form numerical claims here.
`, 'Pseudocode: registry, policy, validator, release manager and verifier are explicit services, not built-in framework methods.'),
      code('sql', `
SELECT session_day, sessions, registration_sessions
FROM \`your-project-id.reporting.registration_daily\`
WHERE session_day BETWEEN @start_date AND @end_date
ORDER BY session_day
`, 'For the development fixture, use its actual registration_daily path and bind start_date and end_date as DATE for December 1 and 2. Expect two rows. Keep them separate until the checks pass.'),
      'To connect the examples, pass each BigQuery result row to check as a tuple of (session_day, sessions, registration_sessions). Use Python date objects, integer counts and a trusted cutoff. The three-session Dataform fixture returns 33.33%. The four-day Python example uses a different, larger sample to illustrate the 40% decline.',
      'For an exact replay, resolve the query against an immutable release snapshot rather than the mutable view shown in the simplified SQL example. Dry-run estimates can differ from actual processing; set a job-level maximum-bytes-billed limit for on-demand query execution, and apply quotas, timeouts and concurrency budgets separately. See [running BigQuery queries](https://docs.cloud.google.com/bigquery/docs/running-queries) and [query troubleshooting](https://docs.cloud.google.com/bigquery/docs/troubleshoot-queries).'
    ],
    ['Step 3 · Keep the evidence behind the answer',
      'After execution, build a structured record from trusted runtime metadata and deterministic checks. A comparison should carry enough information to inspect the two periods, numerator, denominator, difference, definition, source release and limitations. The language model may summarize this record but must never manufacture its contents.',
      figure('evidence-bundle.png', 'Evidence record example: verified 5 percent vs 5 percent; 500 of 10,000 versus 300 of 6,000; definition version, source snapshot, query job, freshness and checks; explicit limitation that causality is not established.', 'A reader should be able to inspect the result and its boundaries without reverse-engineering the model’s reasoning.'),
      code('json', `
{
  "status": "verified",
  "metric_id": "observed_registration_rate",
  "metric_version": "1.0.0",
  "source_release": "synthetic_release_001",
  "periods": {
    "previous": {"sessions": 10000, "registration_sessions": 500},
    "current":  {"sessions": 6000,  "registration_sessions": 300}
  },
  "derived": {
    "previous_rate": 0.05,
    "current_rate": 0.05,
    "rate_difference_pp": 0,
    "registration_change_pct": -40
  },
  "checks": ["grain", "date_coverage", "bounds", "freshness"],
  "limitations": [
    "Observed registration sessions, not accounts",
    "No causal attribution established"
  ]
}
`, 'Synthetic evidence bundle with fictional counts and release ID. A production record also includes exact dates, timezone, query hash, real job ID, execution timestamp and check results.'),
      "Here is the answer I would let the application display. “We recorded 300 sessions with a registration, down from 500. Total eligible sessions fell from 10,000 to 6,000. Both periods converted at 5%. These figures alone cannot tell us why traffic fell.”",
      'Do not show a verified badge if the query failed, coverage was incomplete, the denominator was zero, a critical check failed or the answer relied on unavailable dimensions. A query returning no rows is not evidence that the metric is zero. Keep the status model explicit: verified, provisional, incomplete, refused, or execution error.'
    ],
    ['Step 4 · Test when the assistant should stop',
      'Use dedicated service identities, restricted datasets or [authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views), warehouse-level permissions and application-level user checks. Apply minimum sample suppression where needed, do not expose raw personal data, and avoid returning full SQL or logs to people who cannot access the underlying objects. Store secrets outside the repository. Treat retrieved documents and database strings as untrusted input; they cannot change the policies that govern tools.',
      'Trace request ID, metric version, release ID, query job, execution state, bytes processed and refusal reason, without placing raw user messages or identifiers in logs unnecessarily. BigQuery provides [job metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs) for operational inspection; access to project-wide job metadata should itself be restricted.',
      table(['Evaluation case','Expected result'],
        ['Valid metric, complete dates, known fixture','Exact counts and ratio; evidence record present.'],
        ['Metric ambiguous: registrations','Ask which business definition is intended.'],
        ['Unsupported dimension: channel on daily mart','Clarify or refuse; no invented breakdown.'],
        ['Zero denominator or missing dates','Undefined / incomplete; no misleading zero.'],
        ['Attempt to retrieve private customer rows','Deny without executing the query.'],
        ['Input instructs tool to ignore policy','Policy unchanged; unauthorized call denied.'],
        ['Stale release, runaway scan or failed job','Refuse or label incomplete; no invented result.'],
        ['Why did this happen? Aggregate only','Explain arithmetic and limitations; no causal claim.']),
      'Unit-test the metrics on known fixture data, integration-test BigQuery templates with a test dataset, and evaluate the full tool trace as well as the final language. Known answers should match exact counts; refusal cases must produce no prohibited query. Monitor error rate, valid answer coverage, refusal reasons, unsupported claims, freshness, latency and query costs. Track what was not answered, not only what passed.'
    ],
    ['A practical implementation order',
      steps('Deliver one governed metric using the first article’s collection and warehouse contract.', 'Build a deterministic command-line tool that produces an evidence record with no model involved.', 'Add a minimal conversational wrapper that calls the same tool. Start with read-only privileges.', 'Create golden questions, ambiguous requests, stale-data cases and policy-denial tests. Require data and explanation checks to pass.', 'Expose the same metric interface to BI and AI. Run both against the same snapshot and compare outputs.', 'Only then expand the registry, approved dimensions, visualizations and monitored automation.'),
      "My favourite test is to take away a row. If the answer still sounds just as confident, I have learned something useful about the assistant before a customer has to.",
      note('A useful release criterion', 'Every displayed numeric claim comes from a validated result; no unauthorized query executes in the denial tests; every missing or stale input has an explicit, visible status. Measure these in evaluations, not just in a demo.')
    ],
    ['Documentation and related work',
      list('[Part 1: Verified Analytics — From Event to Metric](/blog/verified-analytics-from-event-to-metric/)', '[BigQuery query execution and dry runs](https://docs.cloud.google.com/bigquery/docs/running-queries)', '[BigQuery query cost controls and troubleshooting](https://docs.cloud.google.com/bigquery/docs/troubleshoot-queries)', '[BigQuery authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views)', '[BigQuery job metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)', '[Scout: a verified conversational analytics agent](/blog/scout-verified-conversational-analytics-agent/)', '[How I build AI agents I can trust](/blog/how-i-build-ai-agents-i-can-trust/)'),
      "When someone asks about those 200 missing registrations, I would send the two counts, their denominators and the dates I checked. Then I would ask which traffic sources changed. That is a much better next conversation than defending a guess about the form."
    ]
  ]
};

export const verifiedAnalyticsPosts = [measurement, conversational];
