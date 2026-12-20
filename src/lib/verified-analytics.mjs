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
  excerpt: 'A practical architecture for proving that the numbers in a dashboard mean what they claim to mean — from the data layer and consent to GA4, BigQuery and Dataform.',
  date: '2026-12-20',
  series,
  sections: [
    ['The problem is not another dashboard',
      'A dashboard says registrations fell by 40%. The first question should not be how to recover the lost conversions. It should be whether registrations actually fell. Did acquisition change? Did a release break the event? Did the consent mix change? Did a late export leave yesterday incomplete? Was the denominator redefined? Each explanation would lead to a different decision.',
      'Verified Analytics is the name I use here for an engineering discipline: a reported claim should be connected to an explicit definition, an authorized source, an execution record and checks that establish what the data can and cannot tell us. It is not a product, a certification or a formal standard. It is a way to design measurement systems that can explain themselves.',
      figure('measurement-chain.png', 'Six stages from business contract to data layer and GTM, GA4 export, BigQuery and Dataform, metric mart and consumption. Evidence is captured at every stage.', 'The verification chain. A downstream number inherits the limitations of every upstream boundary.'),
      note('The central principle', 'Collect once with an explicit contract; transform deterministically; publish only validated metrics; retain the evidence and disclose the limits. A green check never proves that an unobserved event happened.')
    ],
    ['Start with the claim, not the event name',
      'Imagine an online service that wants to measure its registration funnel. We first define the business fact: an account has been created successfully. The registration click, form submission and page refresh are different actions. A backend acknowledgment is preferable to a button click as an indication of success, but an analytics event emitted after that acknowledgment still represents observation, not an exhaustive accounting of all accounts.',
      table(['Contract field', 'Example definition'],
        ['Metric ID / version','observed_registration_sessions / v1'],
        ['Business action','A successful registration observed during an eligible web session.'],
        ['Grain','One row per session; date is the property-local start date.'],
        ['Denominator','Eligible identifiable sessions started during the selected period.'],
        ['Numerator','Eligible sessions with at least one sign_up event.'],
        ['Dimensions','Date; country; device category; session acquisition (separately defined).'],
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
    ['The warehouse is where meaning becomes reproducible',
      'GA4 exports raw collected events into BigQuery. Daily export tables use the events_YYYYMMDD convention; streaming export uses intraday tables. Daily data can be updated as delayed events arrive for up to three days after the event date. Treat the current day as provisional rather than combining overlapping daily and intraday data without a replacement policy.',
      'The GA4 interface and raw export are not necessarily numerically identical. Reporting identity, modeling, attribution choices, thresholds and other processing can create legitimate differences. Read the official [export schema](https://support.google.com/analytics/answer/7029846?hl=en) and [Google’s explanation of UI versus export](https://developers.google.com/analytics/blog/2023/bigquery-vs-ui) before declaring an error.',
      'For a web example, the combination of user_pseudo_id and ga_session_id can identify an observed session within a property, provided both exist. Keep property or stream scope explicit when combining sources. Do not equate missing identity with a new user, and do not infer a person from a shared device.',
      code('sql', `
-- Illustrative GoogleSQL: web property, start-date cohort.
-- Replace project and dataset; bind @start_suffix and @end_suffix
-- as YYYYMMDD strings. Read through the agreed observation window.
WITH events AS (
  SELECT
    user_pseudo_id,
    (SELECT ep.value.int_value FROM UNNEST(event_params) ep
      WHERE ep.key = 'ga_session_id' LIMIT 1) AS sid,
    event_name,
    PARSE_DATE('%Y%m%d', event_date) AS event_day
  FROM \`example_project.analytics_123456.events_*\`
  WHERE _TABLE_SUFFIX BETWEEN @start_suffix AND @end_suffix
    AND REGEXP_CONTAINS(_TABLE_SUFFIX, r'^\\d{8}$')
    AND platform = 'WEB'
    AND event_name IN ('session_start', 'sign_up')
),
sessions AS (
  SELECT user_pseudo_id, sid,
    MIN(IF(event_name = 'session_start', event_day, NULL)) AS session_day,
    LOGICAL_OR(event_name = 'sign_up') AS registered
  FROM events
  WHERE user_pseudo_id IS NOT NULL AND sid IS NOT NULL
  GROUP BY user_pseudo_id, sid
)
SELECT session_day, COUNT(*) AS sessions,
  COUNTIF(registered) AS registration_sessions,
  SAFE_DIVIDE(COUNTIF(registered), COUNT(*)) AS registration_rate
FROM sessions
WHERE session_day IS NOT NULL
  AND session_day BETWEEN PARSE_DATE('%Y%m%d', @start_suffix)
                      AND @cohort_end
GROUP BY session_day
ORDER BY session_day;
`, 'A small, read-only reference query. The scan end may extend past the cohort end to allow cross-day conversion; bind cohort_end as DATE.'),
      'This simplified query assumes an eligible, single-property web stream and a stable export window. It does not filter test traffic, resolve cross-device identity, de-duplicate backend account creation, or count registrations lacking an observed session start. It deliberately collapses repeated sign_up events to one session flag. Production code must implement those contract rules and expose the excluded-record counts.',
      'For large properties materialize the session-level model, partition by session_day and recompute affected session keys when delayed events arrive. Rebuilding only yesterday’s output without looking across session boundaries can miss a conversion that arrived later.'
    ],
    ['Dataform: tests that govern publication',
      'The warehouse architecture can remain small: raw exports, a session-grain candidate, metric output, and a release manifest. I would keep one stable consumption interface for BI and AI, instead of duplicating definitions in every dashboard, notebook and prompt.',
      code('sql', `
-- definitions/assert_registration_sessions.sqlx
config { type: "assertion" }
SELECT session_day, session_key, COUNT(*) AS n
FROM \${ref("session_candidate")}
GROUP BY session_day, session_key
HAVING session_key IS NULL OR session_day IS NULL OR n != 1
`, 'Manual Dataform assertion: any returned row is a failed check.'),
      code('sql', `
-- definitions/registration_daily.sqlx
config {
  type: "table",
  dependencies: ["assert_registration_sessions"]
}
SELECT session_day, COUNT(*) AS sessions,
       COUNTIF(registered) AS registration_sessions,
       SAFE_DIVIDE(COUNTIF(registered), COUNT(*)) AS registration_rate
FROM \${ref("session_candidate")}
GROUP BY session_day
`, 'The publication action explicitly depends on the assertion.'),
      'Dataform [assertions](https://docs.cloud.google.com/dataform/docs/test-data) check conditions such as non-null keys and uniqueness. Crucially, a failed assertion does not automatically stop every downstream action: configure [assertion dependencies](https://docs.cloud.google.com/dataform/docs/dependencies). Add completeness, freshness, range and source reconciliation checks as explicit gates. In production, build a versioned candidate, run all critical checks, then promote the validated snapshot or keep the last known good release. Schedule alerts on failure or missed freshness; a stale but labeled dashboard is preferable to a silently wrong one.',
      table(['Check','Policy'],
        ['Unique session key / valid dates','Critical: block publication.'],
        ['0 ≤ registrations ≤ sessions','Critical: block publication.'],
        ['Expected tables and watermark','Critical if the chosen period is incomplete.'],
        ['Unexpected unknown identity rate','Warn or block according to a documented threshold.'],
        ['Reconciliation against authorized source','Report matched, unmatched and expected consent-related differences.'],
        ['Volume anomaly','Investigate, not automatically reject a legitimate business change.'])
    ],
    ['Worked example: a volume drop is not a conversion-rate drop',
      'Consider this fictional example, deliberately independent of any client dataset. Equal-length windows have 10,000 and 6,000 eligible sessions, with 500 and 300 registration sessions respectively. Both conversion rates are 5%. The absolute number of registration sessions fell by 40%, but so did traffic.',
      figure('traffic-diagnosis.png', 'Previous period: 10,000 sessions, 500 registrations, 5 percent conversion. Current period: 6,000 sessions, 300 registrations, 5 percent conversion. Traffic and registrations both decline 40 percent.', 'Synthetic diagnostic example. The rate is unchanged even though registrations fall.'),
      'A useful decomposition is the volume effect (6,000 − 10,000) × 5% = −200 and the within-rate effect 6,000 × (5% − 5%) = 0. Together these explain the observed difference arithmetically, not causally. They do not prove a specific campaign caused the decline, and the aggregate can hide opposing changes by source or device.',
      'Next compare like-for-like cohorts by acquisition, geography, device, browser and consent observability. Reconcile against independently confirmed accounts where permitted, review the release timeline, inspect identity coverage and validate export completeness. A metric change after a deployment is a clue, not proof of causation. If the observations are incomplete, label the answer accordingly.'
    ],
    ['Operationalize the evidence',
      'Every published metric release should carry a definition version, immutable source or snapshot reference where available, covered dates, timezone, export watermark, query or model fingerprint, execution timestamp, test outcomes and an owner. A BigQuery job ID helps trace execution but is not a permanent copy of the input; retained snapshots or versioned outputs are required for exact replay. Record changes to semantics separately from data refreshes.',
      steps('Choose one consequential business metric and agree its contract.', 'Test application-to-collection behavior with synthetic journeys and consent scenarios.', 'Build one read-only reference query, then a Dataform model with an explicit grain.', 'Create critical assertions, release gating and alerting.', 'Compare the validated metric with an authorized business source; label gaps.', 'Publish one stable interface used by the dashboard and, later, the conversational agent.'),
      'The work is not complete when the dashboard first looks correct. It is complete when the team can explain where the number came from, what it omits and what happens if a check fails.'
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
  excerpt: 'A reference architecture for conversational analytics where metric contracts, deterministic execution, data-quality gates and evidence bundles constrain what the model can claim.',
  date: '2026-12-20',
  series,
  sections: [
    ['A fluent answer is not a verified answer',
      'Ask an analytics assistant why registrations dropped. A fluent model can produce a plausible story about acquisition campaigns, but a plausible story is not an analytical result. It can select the wrong denominator, invent an attribution model, interpret incomplete data as a collapse, or claim causality from a correlation. Even perfect SQL syntax cannot solve these problems.',
      'The first article, [From Event to Metric](/blog/verified-analytics-from-event-to-metric/), described the collection-to-warehouse foundation. The next step is a controller that allows a model to understand a business question while ensuring that only governed, observed results become numerical claims. I call the output an evidence bundle: an inspectable record accompanying a claim. This is a proposed design pattern, not a claim that every answer has been mathematically proven or that a live product has already been deployed.',
      figure('agent-architecture.png', 'A user question is interpreted by a model, validated by a policy and metric registry, executed against an approved BigQuery mart, checked by a verifier and rendered as an answer with evidence. Failed checks lead to clarification or refusal.', 'The model interprets and explains; the deterministic controller enforces access, meaning and execution.')
    ],
    ['The policy boundary: what the model can decide',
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
    ['Step 1: a versioned metric registry',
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
      'Metric changes are reviewed like API changes. Version the registry, maintain golden fixtures and record which metric version each response used. A semantic change is not the same thing as a corrected data refresh.'
    ],
    ['Step 2: typed tools and predictable execution',
      'An agent framework can orchestrate the interaction, but the following structure is independent of the model vendor. The tool accepts a metric ID and dates, not a SQL string. The application rejects invalid ranges and unsupported metrics before it queries the warehouse.',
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
SELECT
  SUM(sessions) AS sessions,
  SUM(registration_sessions) AS registration_sessions,
  SAFE_DIVIDE(SUM(registration_sessions), SUM(sessions)) AS rate
FROM \`example_project.reporting.registration_daily\`
WHERE session_day BETWEEN @start_date AND @end_date
`, 'A parameterized metric template. Object names are fixed by the reviewed registry, never supplied by the user.'),
      'For an exact replay, resolve the query against an immutable release snapshot rather than the mutable view shown in the simplified SQL example. Dry-run estimates can differ from actual processing; set a job-level maximum-bytes-billed limit for on-demand query execution, and apply quotas, timeouts and concurrency budgets separately. See [running BigQuery queries](https://docs.cloud.google.com/bigquery/docs/running-queries) and [query troubleshooting](https://docs.cloud.google.com/bigquery/docs/troubleshoot-queries).'
    ],
    ['Step 3: return evidence, not only a sentence',
      'After execution, build a structured record from trusted runtime metadata and deterministic checks. A comparison should carry enough information to inspect the two periods, numerator, denominator, difference, definition, source release and limitations. The language model may summarize this record but must never manufacture its contents.',
      figure('evidence-bundle.png', 'Evidence record example: verified 5 percent vs 5 percent; 500 of 10,000 versus 300 of 6,000; definition version, source snapshot, query job, freshness and checks; explicit limitation that causality is not established.', 'A reader should be able to inspect the result and its boundaries without reverse-engineering the model’s reasoning.'),
      code('json', `
{
  "status": "verified",
  "metric_id": "observed_registration_rate",
  "metric_version": "1.0.0",
  "source_release": "synthetic_release_001",
  "periods": {
    "previous": {"sessions": 10000, "registrations": 500},
    "current":  {"sessions": 6000,  "registrations": 300}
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
      'A safe renderer can build the sentence directly from the record: “Observed registration sessions decreased by 40%, from 500 to 300. Eligible sessions also decreased by 40%, from 10,000 to 6,000. The registration rate remained 5.0%. The observed change is consistent with lower traffic, but this comparison does not establish a cause.”',
      'Do not show a verified badge if the query failed, coverage was incomplete, the denominator was zero, a critical check failed or the answer relied on unavailable dimensions. A query returning no rows is not evidence that the metric is zero. Keep the status model explicit: verified, provisional, incomplete, refused, or execution error.'
    ],
    ['Step 4: secure the path and test abstention',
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
      'The architecture is deliberately unglamorous. The innovation is not an agent that can query anything. It is an agent that knows what it is allowed to query, can show where an answer came from, and is comfortable saying that the available evidence is insufficient.',
      note('A useful release criterion', 'Every displayed numeric claim comes from a validated result; no unauthorized query executes in the denial tests; every missing or stale input has an explicit, visible status. Measure these in evaluations, not just in a demo.')
    ],
    ['Documentation and related work',
      list('[Part 1: Verified Analytics — From Event to Metric](/blog/verified-analytics-from-event-to-metric/)', '[BigQuery query execution and dry runs](https://docs.cloud.google.com/bigquery/docs/running-queries)', '[BigQuery query cost controls and troubleshooting](https://docs.cloud.google.com/bigquery/docs/troubleshoot-queries)', '[BigQuery authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views)', '[BigQuery job metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)', '[Scout: a verified conversational analytics agent](/blog/scout-verified-conversational-analytics-agent/)', '[How I build AI agents I can trust](/blog/how-i-build-ai-agents-i-can-trust/)'),
      'The important question is not whether AI will replace the dashboard. It is whether the next interface, whatever it looks like, can inherit and explain the same verified measurement foundation.'
    ]
  ]
};

export const verifiedAnalyticsPosts = [measurement, conversational];
