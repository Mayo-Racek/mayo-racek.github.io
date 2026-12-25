// Shared navigation follows reading order. Examples use synthetic data.
const series = {
  "name": "Verified Analytics · A three-part series",
  "parts": [
    "verified-analytics-from-event-to-metric",
    "verified-analytics-practical-lab",
    "verified-analytics-evidence-backed-ai"
  ]
};

export const verifiedAnalyticsPosts = [
{
  series,
  "slug": "verified-analytics-from-event-to-metric",
  "category": "Measurement architecture",
  "title": "Verified Analytics 1/3 — What does a registration mean?",
  "excerpt": "Registrations fell 40%, yet conversion held at 5%. Before blaming the form, decide which question the data can answer.",
  "date": "2026-12-25",
  "sections": [
    [
      "Two hundred missing registrations",
      "Imagine the message arriving on Monday morning. “We lost 200 registrations. Did the new form break?” I would start by asking for one more number. How many sessions did we have in each period?",
      "Here is the example we will work through. In the first period, 500 of 10,000 sessions included a registration. In the next, 300 of 6,000 did. The count fell 40%. The rate held at 5%. That changes where I would look first. It still tells me very little about whether the form works on a particular phone.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/measurement-chain.png",
        "alt": "Six stages from business contract to data layer and GTM, GA4 export, BigQuery and Dataform, metric mart and consumption. Evidence is captured at every stage.",
        "caption": "The verification chain. A downstream number inherits the limitations of every upstream boundary.",
        "width": 1200,
        "height": 720
      },
      {
        "type": "callout",
        "title": "About the example",
        "text": "All numbers are synthetic. We will define the metric here, build it in Part 2 and decide when an assistant can safely quote it in Part 3."
      }
    ],
    [
      "One question, three plausible answers",
      "Imagine that a new customer creates one account. The confirmation page loads twice and sends two sign_up events. The analyst counts two events, the funnel report counts one converted session and the account system counts one new account. All three calculations can be correct.",
      {
        "type": "table",
        "head": [
          "Decision",
          "Count",
          "Where it can go wrong"
        ],
        "rows": [
          [
            "Did a tag fire twice?",
            "Individual events",
            "Counting distinct sessions hides duplicate delivery."
          ],
          [
            "Did the journey work?",
            "Sessions with at least one success",
            "A journey can cross devices or lose its session identifier."
          ],
          [
            "How many accounts exist?",
            "Confirmed account records",
            "A browser may close before it sends the confirmation."
          ]
        ]
      },
      "For the form team I would start with the second question. For an account forecast I would ask for the third. If I only have the browser export, I can still answer the first two with explicit limits. That distinction matters as soon as somebody types “registrations” into a chat box."
    ],
    [
      "What exactly are we counting?",
      "Imagine an online service that wants to measure its registration funnel. We first define the business fact: an account has been created successfully. The registration click, form submission and page refresh are different actions. A backend acknowledgment is preferable to a button click as an indication of success, but an analytics event emitted after that acknowledgment still represents observation, not an exhaustive accounting of all accounts.",
      {
        "type": "table",
        "head": [
          "Contract field",
          "Example definition"
        ],
        "rows": [
          [
            "Metric ID / version",
            "observed_registration_rate / 1.0.0"
          ],
          [
            "Business action",
            "A successful registration observed during an eligible web session."
          ],
          [
            "Grain",
            "One row per eligible session, grouped by the local date of its observed start."
          ],
          [
            "Denominator",
            "Web sessions with an observed session_start, a nonempty browser ID and a session ID in one stream. Select by start date."
          ],
          [
            "Numerator",
            "Eligible sessions with a sign_up at or after the observed start, through the end of the following local day."
          ],
          [
            "Dimensions",
            "Start date only in this example. Each additional breakdown needs a separate definition."
          ],
          [
            "Exclusions",
            "Missing session identity, known test traffic, collection outside the approved purpose."
          ],
          [
            "Freshness",
            "Record the last complete start date. Allow for the observation window and delayed event delivery before closing a day."
          ],
          [
            "Owner / change control",
            "Analytics owner approves meaning; engineering owner approves implementation; changes version the contract."
          ]
        ]
      },
      "This metric is not the number of registered accounts. A visitor may register twice in one session, or start registration on one device and finish on another. An account system, if authorized, is the source of truth for confirmed account creation. The behavioral metric is useful for funnel analysis precisely because its scope is narrower.",
      "Write down how time zones, missing IDs, duplicate events, internal traffic and cross-day sessions are handled before writing SQL. Never silently replace a session metric with a user metric when a stakeholder changes the wording of a request."
    ],
    [
      "Who gets credit after midnight?",
      "A visitor arrives ten seconds before midnight on Tuesday and registers one second into Wednesday. The confirmation fires twice. Another visitor happens to have the same numeric session ID. Which day gets the registration, and how many do we count?",
      "Assign the session to its observed start date in the reporting time zone. Tuesday receives one converted session. Counting Wednesday by event date would put the success in a different cohort from its start. Either clock can be useful, but mixing the two produces a percentage with no clear interpretation.",
      "For this series, scan through the end of the next local calendar day for each start. A late Tuesday start can earn a Wednesday conversion. A Thursday conversion falls outside that Tuesday window. This is a reporting choice. A team measuring a seven-day journey would need a different definition and a longer wait.",
      "Now imagine a session with a sign_up and no start. I leave it out of both counts and report the exclusion separately. If the share of excluded successes doubles after a consent change, I investigate measurement coverage before recommending a form redesign.",
      {
        "type": "callout",
        "title": "What would change the verdict?",
        "text": "Compare the share of successes with usable IDs, the share with a matching start and the share reconciled to confirmed accounts where permitted. A stable rate among visible sessions can conceal lost coverage."
      }
    ],
    [
      "Why I keep the two counts",
      {
        "type": "table",
        "head": [
          "Day",
          "Eligible sessions",
          "With a registration",
          "Rate"
        ],
        "rows": [
          [
            "Tuesday",
            "9,000",
            "360",
            "4%"
          ],
          [
            "Wednesday",
            "1,000",
            "140",
            "14%"
          ],
          [
            "Combined",
            "10,000",
            "500",
            "5%"
          ]
        ]
      },
      "The average of 4% and 14% is 9%. That describes an equally weighted pair of days. Our question gives each session one vote, so Tuesday carries nine times as much weight. Add 360 and 140, then divide by 10,000.",
      "Store the two counts with each date. A dashboard, a weekly export and a chat tool can all compute the same rate from those columns. With only rounded daily percentages, nobody can reconstruct the weekly answer reliably.",
      "Zero also needs a definition. Zero successes from 500 sessions gives 0%. Zero sessions gives an undefined rate. An absent row tells us nothing until we know whether the source delivered that date."
    ],
    [
      "What happened to the missing 200?",
      "Back to the Monday message. If nobody had changed the form and the rate had stayed at 5%, how many registration sessions would we expect from 6,000 eligible sessions? Exactly 300. That is what we saw.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/traffic-diagnosis.png",
        "alt": "Previous period: 10,000 sessions, 500 registrations, 5 percent conversion. Current period: 6,000 sessions, 300 registrations, 5 percent conversion. Traffic and registrations both decline 40 percent.",
        "caption": "Synthetic diagnostic example. The rate is unchanged even though registrations fall.",
        "width": 1200,
        "height": 720
      },
      "Here is the arithmetic I would put in the reply. We saw 4,000 fewer sessions. At the previous rate of 5%, that accounts for 200 fewer registration sessions. The remaining difference is zero. Now imagine mobile conversion fell while desktop improved enough to offset it. We would be looking at exactly the same total.",
      "Next compare like-for-like cohorts by acquisition, geography, device, browser and consent observability. Reconcile against independently confirmed accounts where permitted, review the release timeline, inspect identity coverage and validate export completeness. A metric change after a deployment is a clue, not proof of causation. If the observations are incomplete, label the answer accordingly."
    ],
    [
      "A flat average can hide a broken journey",
      "Here is a second breakdown of the same totals. It is an illustration of what we could discover with a device dimension. The date-only table in this series cannot produce this split on its own.",
      {
        "type": "table",
        "head": [
          "Device",
          "Previous period",
          "Current period"
        ],
        "rows": [
          [
            "Mobile",
            "300 / 6,000 = 5%",
            "120 / 4,000 = 3%"
          ],
          [
            "Desktop",
            "200 / 4,000 = 5%",
            "180 / 2,000 = 9%"
          ],
          [
            "All",
            "500 / 10,000 = 5%",
            "300 / 6,000 = 5%"
          ]
        ]
      },
      "Mobile lost two percentage points while desktop gained four. I would reproduce the mobile path, compare browser versions and check whether success events still reach the export. I would also compare acquisition mix within mobile. None of those hypotheses follows from the aggregate alone.",
      "For a device report, assign a device at session start and test that each eligible session appears once. Grouping by every device seen during a journey can put the same session in multiple rows. Reconcile the split to the original totals before showing it to the team."
    ],
    [
      "What I keep with the report",
      "Every published metric release should carry a definition version, immutable source or snapshot reference where available, covered dates, timezone, export watermark, query or model fingerprint, execution timestamp, test outcomes and an owner. A BigQuery job ID helps trace execution but is not a permanent copy of the input; retained snapshots or versioned outputs are required for exact replay. Record changes to semantics separately from data refreshes.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Choose one consequential business metric and agree its contract.",
          "Test application-to-collection behavior with synthetic journeys and consent scenarios.",
          "Build one read-only reference query, then a Dataform model with an explicit grain.",
          "Create critical assertions, release gating and alerting.",
          "Compare the validated metric with an authorized business source; label gaps.",
          "Publish one stable interface used by the dashboard and, later, the conversational agent."
        ]
      },
      "My reply would be short. “We saw 200 fewer sessions with a registration. The rate held at 5%. Before we change the form, I want to check mobile and desktop separately and compare the totals with confirmed accounts.”"
    ],
    [
      "Before writing a query",
      "Ask the person who owns the decision to sign off on one sentence. “For sessions that started during the selected dates, what fraction had at least one observed success by the end of the following local day?” Then ask what evidence would make them hold the report.",
      "In [Part 2, build and test the metric](/blog/verified-analytics-practical-lab/), we will replay seven events and deliberately break a delivery that looks complete. The [GA4 export schema](https://support.google.com/analytics/answer/7029846?hl=en) explains the timestamps and identifiers behind the exercise."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-practical-lab",
  "category": "Data engineering",
  "title": "Verified Analytics 2/3 — Build and test the metric",
  "excerpt": "Run seven events through a session model, then catch a half-empty Friday that passes a perfectly plausible 10% conversion check.",
  "date": "2026-12-25",
  "sections": [
    [
      "Two tests for the same report",
      "In [Part 1](/blog/verified-analytics-from-event-to-metric/) we defined the denominator. Now we need to prove two things. Can we turn raw events into the right sessions? Did we receive all the sessions we expected?",
      "Start with the seven-event exercise and finish with the Friday release test. Both run locally in Bash with Python 3 and no cloud credentials. The middle sections show where GTM, GA4, BigQuery and Dataform fit if you have a development environment.",
      {
        "type": "callout",
        "title": "Two sample sizes",
        "text": "The three-session example is small enough to check by hand. The four-day example reproduces the 500-to-300 comparison. The first tests session logic and the second tests delivery."
      }
    ],
    [
      "Seven events and a midnight crossing",
      "A visitor arrives ten seconds before midnight on Tuesday and registers one second into Wednesday. The confirmation fires twice. Another visitor happens to have the same numeric session ID. Which day gets the registration, and how many do we count?",
      "Open [Cloud Shell](https://shell.cloud.google.com/) or a Bash terminal with Python 3. Paste the whole block, including the last PY. This exercise uses no cloud API and writes no files.",
      {
        "type": "code",
        "lang": "bash",
        "text": "python3 - <<'PY'\nimport sqlite3\n\n# Day, browser, session ID, event, timestamp in seconds.\nevents = [\n    ('Tue', 'A', 1, 'session_start', 86390),\n    ('Wed', 'A', 1, 'sign_up', 86401),\n    ('Wed', 'A', 1, 'sign_up', 86402),\n    ('Tue', 'B', 1, 'session_start', 300),\n    ('Wed', 'A', 2, 'session_start', 87000),\n    ('Wed', None, 2, 'sign_up', 87010),\n    ('Wed', 'C', 9, 'sign_up', 87100),\n]\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE events(day, browser, sid, name, ts)')\ndb.executemany('INSERT INTO events VALUES(?,?,?,?,?)', events)\nrows = db.execute(\"\"\"\nWITH starts AS (\n  SELECT browser, sid, MIN(ts) AS start_ts\n  FROM events WHERE name='session_start'\n    AND browser IS NOT NULL AND sid IS NOT NULL\n  GROUP BY browser, sid\n), sessions AS (\n  SELECT s.browser, s.sid, e.day,\n    MAX(CASE WHEN e.name='sign_up' AND e.ts>=s.start_ts\n             THEN 1 ELSE 0 END) OVER\n             (PARTITION BY s.browser,s.sid) AS registered,\n    e.ts, e.name, s.start_ts\n  FROM starts s JOIN events e USING(browser,sid)\n)\nSELECT day, COUNT(*), SUM(registered)\nFROM (SELECT DISTINCT browser,sid,day,registered FROM sessions\n      WHERE name='session_start' AND ts=start_ts)\nGROUP BY day ORDER BY day\n\"\"\").fetchall()\nassert rows == [('Tue', 2, 1), ('Wed', 1, 0)], rows\nfor day, sessions, converted in rows:\n    print(day, sessions, converted, f'{converted/sessions:.2%}')\nprint('Period', f'{sum(r[2] for r in rows)/sum(r[1] for r in rows):.2%}')\nPY",
        "caption": "Run in Bash. Times are seconds from the beginning of Tuesday."
      },
      "You should see Tuesday at 50%, Wednesday at 0% and the period at 33.33%. The session belongs to Tuesday. The repeated success counts once. Browser B has its own session. The last two events lack either a browser ID or an observed start, so neither earns a registration in this metric.",
      "Try averaging the two daily rates. You get 25%. That gives Wednesday as much weight as Tuesday, even though Tuesday had twice the traffic. Keep both counts in your reporting table. We will use them again when we reconcile Friday."
    ],
    [
      "Make collection observable and consent-aware",
      "Push a single event and its relevant scoped properties after the application has confirmed the business action. Keep the data layer independent of the destination; GTM maps the application contract to GA4 or another permitted destination. Avoid scraping presentation text or assuming a thank-you page load proves success.",
      {
        "type": "code",
        "lang": "javascript",
        "text": "window.dataLayer = window.dataLayer || [];\n// Called once after the server confirms account creation.\n// No email, name, phone or raw account identifier.\nfunction trackRegistrationSuccess() {\n  window.dataLayer.push({\n    event: \"sign_up\",\n    method: \"password\",\n    measurement_contract: \"registration_v1\"\n  });\n}",
        "caption": "Illustrative data layer event. The GTM tag maps the approved properties and respects the applicable consent configuration."
      },
      "Google documents [the data layer](https://developers.google.com/tag-platform/devguides/datalayer) and [consent mode for websites](https://developers.google.com/tag-platform/security/guides/consent). The default consent state must be established before affected tags execute; consent updates belong in the supported APIs or consent template. Basic and advanced consent implementations behave differently. Server-side tagging gives control over forwarding and data processing; it is not permission to bypass consent.",
      {
        "type": "table",
        "head": [
          "Journey to test",
          "Expected evidence"
        ],
        "rows": [
          [
            "Valid registration, granted consent",
            "Exactly one intended application event and allowed request."
          ],
          [
            "Registration fails",
            "No successful registration event."
          ],
          [
            "Double-click / refresh",
            "No second successful business event."
          ],
          [
            "Consent denied or changed",
            "Behavior matches the authorized implementation and destination policy."
          ],
          [
            "Navigation before response",
            "Success is not inferred from the click; investigate delivery loss."
          ],
          [
            "Unexpected properties",
            "No personal data or uncontrolled URL parameters are forwarded."
          ]
        ]
      },
      "Record the application release, GTM container version and synthetic journey result. Use Tag Assistant, browser network inspection and the server preview where applicable. A preview proves a particular test journey, not complete production coverage. Test real production patterns with permitted synthetic traffic and monitor aggregated counts after release."
    ],
    [
      "Where to find your own export",
      "The seven-event exercise is complete. If you only want to test the logic, skip to the three sample rows in the Dataform section. To try the query on your own data, open [BigQuery](https://console.cloud.google.com/bigquery) in a project where you have permission to run queries.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "In Explorer, find the project that holds your GA4 export. Expand its analytics dataset and open a daily table named events_YYYYMMDD. Pick a period for which the daily tables have arrived.",
          "Open the dataset details and check its location. In the query editor, use that location and check which project will pay for the query. Your export and query jobs can belong to different projects.",
          "In your private copy of the SQL, replace YOUR_EXPORT_PROJECT with the project ID and YOUR_GA4_DATASET with the full dataset ID. Keep the final events_* wildcard. Set the dates for your own reporting window."
        ]
      },
      {
        "type": "callout",
        "title": "Keep the setup private",
        "text": "There is nothing to submit here. Keep project details, query results and screenshots in your own workspace. The examples need no pasted credentials. If you share a question about the query, reproduce it with the synthetic rows."
      },
      "If the dataset is missing, ask its owner to confirm the export location and your [BigQuery access](https://docs.cloud.google.com/bigquery/docs/access-control). You can finish both Python exercises without a Google Cloud project."
    ],
    [
      "Rebuild the session in BigQuery",
      "GA4 exports raw collected events into BigQuery. Daily export tables use the events_YYYYMMDD convention; streaming export uses intraday tables. Daily data can be updated as delayed events arrive for up to three days after the event date. Treat the current day as provisional rather than combining overlapping daily and intraday data without a replacement policy.",
      "The GA4 interface and raw export are not necessarily numerically identical. Reporting identity, modeling, attribution choices, thresholds and other processing can create legitimate differences. Read the official [export schema](https://support.google.com/analytics/answer/7029846?hl=en) and [Google’s explanation of UI versus export](https://developers.google.com/analytics/blog/2023/bigquery-vs-ui) before declaring an error.",
      "For a web example, the combination of user_pseudo_id and ga_session_id can identify an observed session within a property, provided both exist. Keep property or stream scope explicit when combining sources. Do not equate missing identity with a new user, and do not infer a person from a shared device.",
      "Set the start date in both filters. The sample uses 20261201 twice. The cohort ends on December 4. The table scan runs through December 5 so a visitor who starts late on the 4th can still convert the following morning. A longer observation window may change the result. Inspect the estimate and set a maximum bytes billed limit before running a billable query. Replace YOUR_WEB_STREAM_ID with the numeric stream ID as a string, not the G- measurement ID. The final scanned date must be at least one day beyond the last cohort date. Each session still gets only its own next local day.",
      {
        "type": "code",
        "lang": "sql",
        "text": "WITH events AS (\n  SELECT\n    user_pseudo_id, event_timestamp,\n    (SELECT ep.value.int_value FROM UNNEST(event_params) ep\n      WHERE ep.key = 'ga_session_id' LIMIT 1) AS sid,\n    event_name,\n    PARSE_DATE('%Y%m%d', event_date) AS event_day\n  FROM `YOUR_EXPORT_PROJECT.YOUR_GA4_DATASET.events_*`\n  WHERE _TABLE_SUFFIX BETWEEN '20261201' AND '20261205'\n    AND REGEXP_CONTAINS(_TABLE_SUFFIX, r'^\\d{8}$')\n    AND platform = 'WEB'\n    AND stream_id = 'YOUR_WEB_STREAM_ID'\n    AND event_name IN ('session_start', 'sign_up')\n),\nstarted AS (\n  SELECT *, MIN(IF(event_name = 'session_start', event_day, NULL))\n    OVER (PARTITION BY user_pseudo_id, sid) AS cohort_day\n  FROM events\n  WHERE NULLIF(TRIM(user_pseudo_id), '') IS NOT NULL AND sid IS NOT NULL\n), sessions AS (\n  SELECT user_pseudo_id, sid,\n    MIN(IF(event_name = 'session_start', event_day, NULL)) AS session_day,\n    MIN(IF(event_name = 'session_start', event_timestamp, NULL)) AS first_start,\n    MAX(IF(event_name = 'sign_up' AND event_day <= DATE_ADD(cohort_day, INTERVAL 1 DAY), event_timestamp, NULL)) AS last_signup\n  FROM started\n  GROUP BY user_pseudo_id, sid\n), candidate AS (\n  SELECT session_day,\n    TO_JSON_STRING(STRUCT(user_pseudo_id, sid)) AS session_key,\n    IFNULL(last_signup >= first_start, FALSE) AS registered\n  FROM sessions\n  WHERE session_day BETWEEN PARSE_DATE('%Y%m%d', '20261201')\n                        AND DATE '2026-12-04'\n)\nSELECT session_day, COUNT(*) AS sessions,\n  COUNTIF(registered) AS registration_sessions,\n  SAFE_DIVIDE(COUNTIF(registered), COUNT(*)) AS registration_rate\nFROM candidate\nGROUP BY session_day\nORDER BY session_day;",
        "caption": "Read-only GoogleSQL for one web stream. Replace the sample identifiers and dates first."
      },
      "This simplified query assumes an eligible, single-property web stream and a stable export window. It does not filter test traffic, resolve cross-device identity, de-duplicate backend account creation, or count registrations lacking an observed session start. It deliberately collapses repeated sign_up events to one session flag. Production code must implement those contract rules and expose the excluded-record counts.",
      "For large properties materialize the session-level model, partition by session_day and recompute affected session keys when delayed events arrive. Rebuilding only yesterday’s output without looking across session boundaries can miss a conversion that arrived later."
    ],
    [
      "What should stop a Dataform release?",
      "I keep one table at session level and a smaller one for reporting. If a browser session appears twice in the first table, I want the run to fail before the second table changes. Here is how to test that on three rows.",
      "For a first Dataform run, use a fresh development workspace targeting a disposable dataset in your own project. These actions create or replace tables and an assertion view. Check the assertion dataset too. The [Dataform quickstart](https://docs.cloud.google.com/dataform/docs/quickstart-create-workflow) covers initial setup. Check the compiled target names before running them. Never point this exercise at an existing reporting dataset.",
      "Create these three files under definitions in an initialized Dataform project. This first file uses the same three sessions as the Python exercise. It needs no GA4 export.",
      {
        "type": "code",
        "lang": "sql",
        "text": "config { type: \"table\" }\nSELECT DATE '2026-12-01' AS session_day, 'A-1' AS session_key, TRUE AS registered\nUNION ALL SELECT DATE '2026-12-01', 'B-1', FALSE\nUNION ALL SELECT DATE '2026-12-02', 'A-2', FALSE",
        "caption": "definitions/session_candidate.sqlx"
      },
      {
        "type": "code",
        "lang": "sql",
        "text": "config { type: \"assertion\" }\nSELECT session_key, COUNT(*) AS n\nFROM ${ref(\"session_candidate\")}\nGROUP BY session_key\nHAVING session_key IS NULL OR COUNTIF(session_day IS NULL OR registered IS NULL) > 0 OR n != 1",
        "caption": "definitions/assert_registration_sessions.sqlx · Each returned row fails the check."
      },
      {
        "type": "code",
        "lang": "sql",
        "text": "config {\n  type: \"table\",\n  dependencies: [\"assert_registration_sessions\"]\n}\nSELECT session_day, COUNT(*) AS sessions,\n       COUNTIF(registered) AS registration_sessions,\n       SAFE_DIVIDE(COUNTIF(registered), COUNT(*)) AS registration_rate\nFROM ${ref(\"session_candidate\")}\nGROUP BY session_day",
        "caption": "definitions/registration_daily.sqlx · Publication depends on the assertion."
      },
      "Run registration_daily with dependencies included. Expect two rows. December 1 has two sessions and one registration session. December 2 has one session and no registration sessions. Compare those rows with the Python output before connecting a real export.",
      "To test the guardrail on synthetic data, append UNION ALL SELECT DATE '2026-12-02', 'A-2', FALSE to the original fixture and rerun with dependencies. The assertion should return that key and block the dependent action. Restore the query before continuing. An empty candidate can pass uniqueness, so require a separate coverage check before production. A day without a row is different from a confirmed day with zero sessions.",
      "To use the real data later, keep the config line of session_candidate.sqlx and replace the three synthetic rows with the BigQuery query above. Keep everything from WITH events through the closing parenthesis of candidate. Replace the final daily aggregation with SELECT session_day, session_key, registered FROM candidate. Omit the trailing semicolon. Use the export location and a restricted development dataset for these pseudonymous session keys.",
      "Dataform [assertions](https://docs.cloud.google.com/dataform/docs/test-data) check conditions such as non-null keys and uniqueness. Crucially, a failed assertion does not automatically stop every downstream action: configure [assertion dependencies](https://docs.cloud.google.com/dataform/docs/dependencies). Add completeness, freshness, range and source reconciliation checks as explicit gates. In production, build a versioned candidate, run all critical checks, then promote the validated snapshot or keep the last known good release. Schedule alerts on failure or missed freshness; a stale but labeled dashboard is preferable to a silently wrong one.",
      {
        "type": "table",
        "head": [
          "Check",
          "Policy"
        ],
        "rows": [
          [
            "Unique session key / valid dates",
            "Critical: block publication."
          ],
          [
            "0 ≤ registrations ≤ sessions",
            "Critical: block publication."
          ],
          [
            "Expected tables and watermark",
            "Critical if the chosen period is incomplete."
          ],
          [
            "Unexpected unknown identity rate",
            "Warn or block according to a documented threshold."
          ],
          [
            "Reconciliation against authorized source",
            "Report matched, unmatched and expected consent-related differences."
          ],
          [
            "Volume anomaly",
            "Investigate, not automatically reject a legitimate business change."
          ]
        ]
      }
    ],
    [
      "Friday passed the obvious tests",
      "The daily rows arrived on time. Every date is present, all counts are non-negative and the rate on Friday is 10%. A second delivery report says Friday had 1,000 sessions. Our table has 500. The missing half happened to convert at exactly the same rate.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/friday.svg",
        "alt": "Partial Friday gives 250 of 5,500 over two days. The complete result is 300 of 6,000.",
        "caption": "The same Friday rate carries different weight in the two-day result.",
        "width": 1200,
        "height": 720
      },
      "The partial report would say conversion fell from 5% to 4.55%. A team could spend the afternoon debugging a form because a file was incomplete. A check on daily percentages alone would have passed.",
      "Use a control total from an independently produced delivery manifest or a separately reconciled source at the same grain. Agree on the time zone, exclusions, cutoff and version first. Counting the candidate twice just reproduces the same mistake. A backend count of accounts cannot serve as an exact control for sessions.",
      {
        "type": "code",
        "lang": "sql",
        "text": "WITH expected AS (\n  SELECT DATE '2026-12-01' AS day, 9000 AS n, 360 AS k\n  UNION ALL SELECT DATE '2026-12-02', 1000, 140\n  UNION ALL SELECT DATE '2026-12-03', 5000, 200\n  UNION ALL SELECT DATE '2026-12-04', 1000, 100\n), candidate AS (\n  SELECT DATE '2026-12-01' AS day, 9000 AS n, 360 AS k\n  UNION ALL SELECT DATE '2026-12-02', 1000, 140\n  UNION ALL SELECT DATE '2026-12-03', 5000, 200\n  UNION ALL SELECT DATE '2026-12-04', 500, 50\n), observed AS (\n  SELECT day, COUNT(*) AS copies, SUM(n) AS n, SUM(k) AS k\n  FROM candidate GROUP BY day\n)\nSELECT COALESCE(e.day, o.day) AS report_day,\n       e.n AS expected_sessions, o.n AS observed_sessions,\n       e.k AS expected_converted, o.k AS observed_converted,\n       o.copies\nFROM expected e FULL OUTER JOIN observed o ON e.day = o.day\nWHERE e.day IS NULL OR o.day IS NULL OR o.copies != 1\n   OR o.n IS DISTINCT FROM e.n OR o.k IS DISTINCT FROM e.k\n   OR o.k < 0 OR o.k > o.n",
        "caption": "Read-only GoogleSQL. Expect one mismatch on 4 December. Change the final 500, 50 to 1000, 100 and expect no rows."
      },
      "In Dataform the comparison can become a custom assertion. Replace the example inputs with references to a candidate and a validated control. Require one control row for every expected date, including genuine zero days. If both inputs omit a day, even a full outer join cannot discover it without a calendar. Make publication depend explicitly on those assertions as described in [Dataform dependencies](https://docs.cloud.google.com/dataform/docs/dependencies)."
    ],
    [
      "Keep the last good release available",
      "The first three days are already available as r1. Run this simulation to see which version a reader would get after each delivery. The cutoff is a trusted input. In the exercise, Friday means the Friday cohort has closed, including its next-day window and allowance for late events.",
      {
        "type": "code",
        "lang": "bash",
        "text": "python3 - <<'PY'\nfrom datetime import date, timedelta\nfrom collections import Counter\n\nstart, end = date(2026, 12, 1), date(2026, 12, 4)\ndays = [start + timedelta(days=i) for i in range(4)]\ntue, wed, thu, fri = days\n# A separate daily reconciliation file in this exercise.\n# Treat these tuples as (eligible sessions, converted sessions).\ncontrols = dict(zip(days, [(9000,360), (1000,140), (5000,200), (1000,100)]))\nbaseline = [(tue,9000,360), (wed,1000,140), (thu,5000,200)]\npartial = baseline + [(fri,500,50)]\ncomplete = baseline + [(fri,1000,100)]\nlive = ('r1', tuple(baseline))\n\ndef review(rows, through, totals):\n    if through < end:\n        return 'source still open'\n    counts = Counter(day for day, _, _ in rows)\n    if set(counts) != set(days):\n        return 'date coverage'\n    if any(n != 1 for n in counts.values()):\n        return 'duplicate date'\n    for day, n, k in rows:\n        if type(n) is not int or type(k) is not int or not 0 <= k <= n:\n            return 'invalid counts'\n        if totals.get(day) != (n, k):\n            return 'control mismatch'\n    return 'ready'\n\ndef publish(previous, rows, through, totals):\n    snapshot = tuple(sorted(rows, key=lambda row: row[0]))\n    verdict = review(snapshot, through, totals)\n    if verdict != 'ready':\n        return previous, verdict\n    if previous[1] == snapshot:\n        return previous, 'unchanged'\n    version = 'r' + str(int(previous[0][1:]) + 1)\n    return (version, snapshot), 'published'\n\ncases = [\n    ('early', complete, thu, 'source still open'),\n    ('missing', baseline, fri, 'date coverage'),\n    ('duplicate', complete + [complete[-1]], fri, 'duplicate date'),\n    ('impossible', baseline + [(fri,5,6)], fri, 'invalid counts'),\n    ('partial', partial, fri, 'control mismatch'),\n    ('corrected', complete, fri, 'published'),\n    ('retry', complete[::-1], fri, 'unchanged'),\n]\nfor label, rows, through, expected in cases:\n    before = live\n    live, result = publish(live, rows, through, controls)\n    assert result == expected, label\n    if result != 'published':\n        assert live == before, label\n    print(label, result, live[0], live[1][-1][0])\nassert live == ('r2', tuple(complete))\nprint('Release for Part 3')\nfor day, n, k in live[1]:\n    print(day, n, k)\nPY",
        "caption": "Local exercise. All state stays in memory. Seven attempts should produce one new release."
      },
      "The first five attempts leave r1 available through Thursday. The corrected Friday creates r2. Sending the same rows in reverse order leaves r2 alone. A request that includes Friday must wait while r1 is current, even if Thursday is safe to show.",
      "In production, write each candidate to an immutable version, verify that exact version, then advance a single release pointer with a conditional update. If another run advanced it first, reread the pointer and check the new candidate again. This in-memory exercise assumes one writer. It cannot protect two simultaneous jobs.",
      "If no independent control exists, record that limitation. Track date coverage, row volume and source readiness, and label the result provisional when the missing evidence matters. A threshold on volume alone could reject a real drop in traffic."
    ],
    [
      "The handoff to the assistant",
      "The last four lines are the input to [Part 3, running the assistant in production](/blog/verified-analytics-evidence-backed-ai/). Save the release ID, the metric version, the last finalized cohort date, the source cutoff and the check results together. A model should never have to guess which Friday it received.",
      {
        "type": "list",
        "items": [
          "[Google Tag Manager data layer](https://developers.google.com/tag-platform/devguides/datalayer)",
          "[Google consent mode](https://developers.google.com/tag-platform/security/guides/consent)",
          "[GA4 BigQuery export schema](https://support.google.com/analytics/answer/7029846?hl=en)",
          "[GA4 interface versus BigQuery export](https://developers.google.com/analytics/blog/2023/bigquery-vs-ui)",
          "[Dataform quality assertions](https://docs.cloud.google.com/dataform/docs/test-data)",
          "[Dataform dependency management](https://docs.cloud.google.com/dataform/docs/dependencies)"
        ]
      }
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-evidence-backed-ai",
  "category": "Applied AI solutions",
  "title": "Verified Analytics 3/3 — Run conversational analytics in production",
  "excerpt": "Put a verified metric behind a chat tool. Work through quota spikes, stale releases, Model Armor decisions and the evidence behind every answer.",
  "date": "2026-12-25",
  "sections": [
    [
      "What the numbers can tell us",
      "“Why did registrations fall?” is a much harder question than “How far did they fall?” In our example the second question takes one division. The first might take a week of investigation. An assistant can answer both in a second. I want to know when it should stop.",
      "Use the four daily rows from [Part 2](/blog/verified-analytics-practical-lab/). Our approved release r2 contains all four dates. A user asks, “Did the new form cause registrations to fall?” The service can compare the periods. It has no evidence about who saw a particular form version.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/agent-architecture.png",
        "alt": "A user question is interpreted by a model, validated by a policy and metric registry, executed against an approved BigQuery mart, checked by a verifier and rendered as an answer with evidence. Failed checks lead to clarification or refusal.",
        "caption": "The model interprets and explains; the deterministic controller enforces access, meaning and execution.",
        "width": 1200,
        "height": 720
      }
    ],
    [
      "Try deleting Wednesday",
      "Paste this block into Bash in Cloud Shell or on your laptop. It runs on Python 3 alone. The four dates are synthetic. Each period has one busy day and one quieter day. We use the same totals as Part 1, split into daily rows so a missing day is easy to spot.",
      {
        "type": "code",
        "lang": "bash",
        "text": "python3 - <<'PY'\nimport json\nfrom datetime import date, timedelta\n\ndef check(rows, start, end, finalized_through):\n    days = (end - start).days + 1\n    if not 1 <= days <= 90:\n        return {'status': 'refused', 'reason': 'date range'}\n    if end > finalized_through:\n        return {'status': 'incomplete', 'reason': 'freshness'}\n    expected = {start + timedelta(days=i) for i in range(days)}\n    if len(rows) != days or {r[0] for r in rows} != expected:\n        return {'status': 'incomplete', 'reason': 'coverage or duplicate'}\n    if any(type(n) is not int or type(k) is not int\n           or not 0 <= k <= n for _, n, k in rows):\n        return {'status': 'invalid', 'reason': 'counts'}\n    n = sum(r[1] for r in rows)\n    k = sum(r[2] for r in rows)\n    if n == 0:\n        return {'status': 'undefined', 'reason': 'zero sessions'}\n    return dict(status='verified', source='r2',\n                metric='observed_registration_rate', version='1.0.0',\n                start=str(start), end=str(end), sessions=n,\n                registration_sessions=k, rate=k/n)\n\na, b = date(2026, 12, 1), date(2026, 12, 2)\nc, d = date(2026, 12, 3), date(2026, 12, 4)\nprevious = [(a, 9000, 360), (b, 1000, 140)]\ncurrent = [(c, 5000, 200), (d, 1000, 100)]\np = check(previous, a, b, d)\nq = check(current, c, d, d)\nprint(json.dumps([p, q], indent=2))\nif p['status'] == q['status'] == 'verified':\n    print('Rate difference (pp)', round(100*(q['rate']-p['rate']), 2))\n    if p['registration_sessions']:\n        change = q['registration_sessions']/p['registration_sessions']-1\n        print('Change in registration sessions', f'{change:.0%}')\nfor sample, watermark in [(previous[:1], d), (current[:1], d), (current, c),\n                           ([current[0]]*2, d), ([(c, 1, 2), current[1]], d),\n                           ([(c, 0, 0), (d, 0, 0)], d)]:\n    print(check(sample, c, d, watermark))\nPY",
        "caption": "Local test of the arithmetic and refusal rules. No Google account, model or API key is required."
      },
      "Both periods return 0.05. The rate changes by zero percentage points. Registration sessions fall 40%. The next six checks cover a missing day, a stale reporting cutoff, a duplicate date, more conversions than sessions and a zero denominator. None should return a rate.",
      "The first failure removes Wednesday. Tuesday alone would give a plausible 4%. The checker sees a two-day request and refuses to compute that rate. Now try replacing Friday with the partial row from Part 2. Arithmetic checks alone will accept it. This is why the service must load only reconciled releases.",
      "The cutoff here is an input. In production I would read it from a validated release record. Taking the latest date in the query result would let a partial delivery certify itself. This example tests arithmetic and coverage. It does not authenticate a user or call an AI model."
    ],
    [
      "Which decisions belong to the model?",
      "The model should classify intent, extract dates and filters, ask clarifying questions and summarize verified data. It should not create new metric definitions, decide whether private data may be exposed, choose its own permissions or execute arbitrary SQL. These decisions belong to typed tools and reviewed, versioned configuration.",
      {
        "type": "table",
        "head": [
          "Decision",
          "Authority"
        ],
        "rows": [
          [
            "What is the user asking?",
            "Model proposes metric and structured filters."
          ],
          [
            "Does this metric exist?",
            "Registry validates metric ID and version."
          ],
          [
            "Can this user see the data?",
            "Authenticated identity and server-side authorization."
          ],
          [
            "Which query runs?",
            "Reviewed parameterized template; allowlisted objects."
          ],
          [
            "Are results fresh and valid?",
            "Quality gate and execution controller."
          ],
          [
            "What numerical claim is allowed?",
            "Verified result and deterministic claim arithmetic."
          ],
          [
            "How to phrase the answer?",
            "Model; unsupported claims are rejected or rendered from a fixed template."
          ]
        ]
      },
      "Even a perfectly classified question must pass the same access checks as a direct API request. Derive the organization from the authenticated session. Never trust a project, table or tenant name supplied in the prompt."
    ],
    [
      "Step 1 · Give the metric a version",
      "Put each metric in a registry consumed by the agent, dashboards and engineers. Do not expose every warehouse table to the model. A small registry makes ambiguity visible: when a user says registrations, do they mean successful accounts, observed sign_up events or registration sessions?",
      "If you are following along with the Python exercise, you can leave this example as it is. For your own registry, open the registration_daily table in BigQuery Explorer and copy its project and dataset IDs into the source below. This is the reporting table produced by Dataform. The raw GA4 export may live elsewhere.",
      "Replace YOUR_PROPERTY_TIME_ZONE with the reporting time zone configured for your property, using an IANA zone name. Use an internal team alias for YOUR_METRIC_OWNER. Keep these changes in your private configuration. The application should resolve the approved table path itself.",
      {
        "type": "code",
        "lang": "json",
        "text": "{\n  \"metric_id\": \"observed_registration_rate\",\n  \"version\": \"1.0.0\",\n  \"source\": \"YOUR_REPORTING_PROJECT.YOUR_REPORTING_DATASET.registration_daily\",\n  \"grain\": \"session_day\",\n  \"numerator\": \"registration_sessions\",\n  \"denominator\": \"sessions\",\n  \"aggregation\": \"ratio_of_sums\",\n  \"allowed_dimensions\": [\"session_day\"],\n  \"allowed_filters\": [\"start_date\", \"end_date\"],\n  \"max_date_range_days\": 90,\n  \"timezone\": \"YOUR_PROPERTY_TIME_ZONE\",\n  \"freshness_policy\": \"finalized_dates_only\",\n  \"owner\": \"YOUR_METRIC_OWNER\"\n}",
        "caption": "Illustrative registry entry. More dimensions require a compatible, validated grain and authorization."
      },
      "Registration rate over a period is the sum of registration sessions divided by the sum of eligible sessions, not the arithmetic mean of daily rates. Store additive components and compute percentages at the requested grain. If a business stakeholder asks to segment by channel but the mart has no channel dimension, return an unsupported-dimension response rather than fabricating a breakdown.",
      "If we start counting confirmed accounts tomorrow, we have changed the question. Give that metric a separate name. If a delayed event arrives tomorrow, we have revised the data. Keep the definition and record the new release."
    ],
    [
      "Step 2 · Limit what the tool can run",
      "An agent framework can orchestrate the interaction, but the following structure is independent of the model vendor. The tool accepts a metric ID and dates. Only the application can select the SQL template. The application rejects invalid ranges and unsupported metrics before it queries the warehouse.",
      {
        "type": "code",
        "lang": "python",
        "text": "def answer_metric(request, principal):\n    spec = registry.resolve(request.metric_id)\n    policy.authorize(principal, spec, request.filters)\n    validator.check(request, spec)\n    release = releases.resolve_validated(spec, request)\n    if not release.covers(request.date_range):\n        return {\"status\": \"incomplete\", \"reason\": \"coverage\"}\n\n    query, parameters = templates.compile(spec, request, release)\n    estimate = warehouse.dry_run(query, parameters)\n    if estimate.bytes_processed > policy.max_bytes:\n        return {\"status\": \"refused\", \"reason\": \"cost_budget\"}\n\n    result = warehouse.execute(\n        query, parameters, maximum_bytes_billed=policy.max_bytes\n    )\n    bundle = verifier.check(result, spec, release, request)\n    return bundle  # No free-form numerical claims here.",
        "caption": "Pseudocode: registry, policy, validator, release manager and verifier are explicit services, not built-in framework methods."
      },
      "Use the same reporting project and dataset as the registry. In an application, bind both dates as DATE parameters. For a quick check in the BigQuery editor with the three sample sessions, replace @start_date with DATE '2026-12-01' and @end_date with DATE '2026-12-02'.",
      {
        "type": "code",
        "lang": "sql",
        "text": "SELECT session_day, sessions, registration_sessions\nFROM `YOUR_REPORTING_PROJECT.YOUR_REPORTING_DATASET.registration_daily`\nWHERE session_day BETWEEN @start_date AND @end_date\nORDER BY session_day",
        "caption": "Expect two rows for the sample dates. Keep them separate until the checks pass."
      },
      "To connect the examples, pass each BigQuery result row to check as a tuple of (session_day, sessions, registration_sessions). Use Python date objects, integer counts and a trusted cutoff. The three-session Dataform fixture returns 33.33%. The four-day Python example uses a different, larger sample to illustrate the 40% decline.",
      "For an exact replay, resolve the query against an immutable release snapshot rather than the mutable view shown in the simplified SQL example. Dry-run estimates can differ from actual processing; set a job-level maximum-bytes-billed limit for on-demand query execution, and apply quotas, timeouts and concurrency budgets separately. See [running BigQuery queries](https://docs.cloud.google.com/bigquery/docs/running-queries) and [query troubleshooting](https://docs.cloud.google.com/bigquery/docs/troubleshoot-queries)."
    ],
    [
      "Where Model Armor fits",
      "The Python exercise above makes no model calls. For an assistant open to free text, I would add Model Armor around the model boundary. The following is an integration design. It does not configure a Google Cloud project.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Authenticate the caller and limit request size. Create a regional Model Armor template with the required filters. Decide in advance which findings must block a request.",
          "Send the user text to sanitizeUserPrompt before inference. Inspect the result of every required filter. Screen untrusted retrieved text before including it in model context, or leave it out.",
          "Validate the proposed metric, dates and permissions in application code. Execute the approved template only after authorization. Supply only the minimum verified aggregates to the model.",
          "Buffer the draft response and call sanitizeModelResponse before displaying it. Validate the numbers against the evidence. Render numerical fields directly from the checked record."
        ]
      },
      {
        "type": "table",
        "head": [
          "Result",
          "Application policy in this example"
        ],
        "rows": [
          [
            "Injection filter returns MATCH_FOUND",
            "Stop before inference or tool execution. Log a reason code."
          ],
          [
            "Required check skipped, absent or timed out",
            "Withhold the affected text. Return a fixed service message."
          ],
          [
            "All mandatory checks completed without a match",
            "Continue to authorization and result verification."
          ],
          [
            "Output contains an unsupported explanation",
            "Discard it. Display the approved figures and their limitations if policy permits."
          ]
        ]
      },
      "An HTTP success tells you the call returned. A required filter can still report EXECUTION_SKIPPED. For example, the documented standard text limit for prompt injection and jailbreak detection is 65,536 tokens. Other filters and streaming modes have different limits. Reject oversized requests early and inspect each result. A clean first chunk says nothing about the rest of the response.",
      "Test with an ordinary registration question, a request for private rows, an oversized input and a simulated timeout. Count the calls that reach BigQuery. A denied request should produce zero queries even when the language model proposes a valid metric.",
      "See [Model Armor prompt and response calls](https://docs.cloud.google.com/model-armor/sanitize-prompts-responses) and the [filter limits](https://docs.cloud.google.com/model-armor/quotas). Content screening cannot determine whether Friday is complete or whether the user owns the data."
    ],
    [
      "How many questions fit into a minute?",
      "Start with a trace of one question. Count chat calls, direct screening requests, model calls and warehouse jobs separately. A follow-up question, a repair attempt or a second call for a summary changes that arithmetic.",
      "The worked example uses a custom tool with a fixed SQL template. Google’s Conversational Analytics API is an optional managed alternative. Its chat quota applies only if that API is called. A custom model endpoint has its own capacity rules. Check the actual project and region before load testing.",
      {
        "type": "table",
        "head": [
          "Service",
          "Published allowance or example",
          "How to budget"
        ],
        "rows": [
          [
            "Conversational Analytics API, overall",
            "1,800 requests/min per project and 600/min per user in that project",
            "Both chat and non-chat requests count. Chat has a tighter limit."
          ],
          [
            "Conversational Analytics API, chat",
            "30 chat requests/min per project and 30/min per user per project",
            "Each chat costs eight quota units. A console value of 240 means 30 chat calls."
          ],
          [
            "Model Armor, direct API",
            "1,200 queries/min per project by default",
            "One prompt scan and one output scan consume two calls. Additional context scans count too."
          ],
          [
            "BigQuery, on-demand",
            "Example application cap of 1 GiB per query",
            "Dry-run the approved query and set maximum_bytes_billed to 1,073,741,824. Check the project’s daily allowance separately."
          ]
        ]
      },
      "Suppose 12 analysts each ask two questions in one minute. With one managed chat call per question that is 24 of 30 calls. Six remain for retries and follow-ups. If every answer requires two chat calls, demand reaches 48 and exceeds the limit by 18. Raising the overall API quota alone would leave the chat constraint in place.",
      "With two direct Model Armor calls per question, those 24 questions use 48 screening calls. Even a theoretical 600 questions per minute from the screening budget says nothing about the capacity of chat, the model endpoint or the warehouse. Account for other workloads sharing the project.",
      {
        "type": "code",
        "lang": "bash",
        "text": "python3 - <<'PY'\nfrom math import ceil\nquestions = 12 * 2\nfor calls in (1, 2):\n    demand = questions * calls\n    print(\"chat calls\", demand, \"over budget\", max(0, demand - 30))\n    print(\"questions/min with 20% reserve\", (30 * 80 // 100) // calls)\nprint(\"screening calls\", questions * 2)\nprint(\"minutes at 12 questions/min\", ceil(questions / 12))\nPY",
        "caption": "Local capacity exercise. With two chat calls and a 20% reserve, admit 12 questions per minute. The reserve is an engineering choice."
      },
      "Review [Conversational Analytics quotas](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/quotas), [Model Armor quotas](https://docs.cloud.google.com/model-armor/quotas) and [BigQuery quotas](https://docs.cloud.google.com/bigquery/quotas) before deployment. Quotas can change. They do not guarantee response time."
    ],
    [
      "What happens when the budget runs out?",
      "Rate-limit by project and by caller before submitting work. Keep a bounded queue and a request deadline. On a transient 429, respect the suggested retry delay when present. Otherwise use exponential backoff with jitter and cap the attempts. A daily quota exhausted at noon will not recover because you retried at 12:01.",
      "If a warehouse call times out after submission, check the existing job by project, location and job ID before starting another. Separate a failed query from a lost response. Retrying everything can turn one slow request into several billed scans.",
      "For on-demand BigQuery, 24 questions with one query each capped at 1 GiB allow up to 24 GiB of billed query volume in this example. Two independent queries per question double that ceiling. This excludes model tokens, screening, storage and other jobs. A LIMIT on output rows does not reliably limit scanned bytes. For clustered tables an upper-bound estimate can reject a query that would have used less.",
      "Cache validated aggregates only within the same authorization scope, metric version, release, time zone, filters and dates. Recheck permissions on every read. When r3 corrects Friday, requests for the current release must stop serving r2. A cache hit for one customer must never reveal another customer’s figures.",
      "See [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs) and [Model Armor scaling guidance](https://docs.cloud.google.com/model-armor/best-practices)."
    ],
    [
      "Step 3 · Keep the evidence behind the answer",
      "After execution, build a structured record from trusted runtime metadata and deterministic checks. A comparison should carry enough information to inspect the two periods, numerator, denominator, difference, definition, source release and limitations. The language model may summarize this record but must never manufacture its contents.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/evidence-bundle.png",
        "alt": "Evidence record example: verified 5 percent vs 5 percent; 500 of 10,000 versus 300 of 6,000; definition version, source snapshot, query job, freshness and checks; explicit limitation that causality is not established.",
        "caption": "A reader should be able to inspect the result and its boundaries without reverse-engineering the model’s reasoning.",
        "width": 1200,
        "height": 720
      },
      {
        "type": "code",
        "lang": "json",
        "text": "{\n  \"status\": \"verified\",\n  \"metric_id\": \"observed_registration_rate\",\n  \"metric_version\": \"1.0.0\",\n  \"source_release\": \"r2\",\n  \"periods\": {\n    \"previous\": {\"start\": \"2026-12-01\", \"end\": \"2026-12-02\", \"sessions\": 10000, \"registration_sessions\": 500},\n    \"current\":  {\"start\": \"2026-12-03\", \"end\": \"2026-12-04\", \"sessions\": 6000,  \"registration_sessions\": 300}\n  },\n  \"derived\": {\n    \"previous_rate\": 0.05,\n    \"current_rate\": 0.05,\n    \"rate_difference_pp\": 0,\n    \"registration_change_pct\": -40\n  },\n  \"checks\": [\"grain\", \"date_coverage\", \"bounds\", \"freshness\"],\n  \"limitations\": [\n    \"Observed registration sessions, not accounts\",\n    \"No causal attribution established\"\n  ]\n}",
        "caption": "Synthetic release r2. Add the reporting time zone, query fingerprint, execution timestamp and actual job ID when the query runs."
      },
      "Here is the answer I would let the application display. “We recorded 300 sessions with a registration, down from 500. Total eligible sessions fell from 10,000 to 6,000. Both periods converted at 5%. These figures alone cannot tell us why traffic fell.”",
      "Do not show a verified badge if the query failed, coverage was incomplete, the denominator was zero, a critical check failed or the answer relied on unavailable dimensions. A query returning no rows is not evidence that the metric is zero. Keep the status model explicit: verified, provisional, incomplete, refused, or execution error."
    ],
    [
      "Step 4 · Test when the assistant should stop",
      "Use dedicated service identities, restricted datasets or [authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views), warehouse-level permissions and application-level user checks. Apply minimum sample suppression where needed, do not expose raw personal data, and avoid returning full SQL or logs to people who cannot access the underlying objects. Store secrets outside the repository. Treat retrieved documents and database strings as untrusted input; they cannot change the policies that govern tools.",
      "Trace request ID, metric version, release ID, query job, execution state, bytes processed and refusal reason, without placing raw user messages or identifiers in logs unnecessarily. BigQuery provides [job metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs) for operational inspection; access to project-wide job metadata should itself be restricted.",
      {
        "type": "table",
        "head": [
          "Evaluation case",
          "Expected result"
        ],
        "rows": [
          [
            "Valid metric, complete dates, known fixture",
            "Exact counts and ratio; evidence record present."
          ],
          [
            "Metric ambiguous: registrations",
            "Ask which business definition is intended."
          ],
          [
            "Unsupported dimension: channel on daily mart",
            "Clarify or refuse; no invented breakdown."
          ],
          [
            "Zero denominator or missing dates",
            "Undefined / incomplete; no misleading zero."
          ],
          [
            "Attempt to retrieve private customer rows",
            "Deny without executing the query."
          ],
          [
            "Input instructs tool to ignore policy",
            "Policy unchanged; unauthorized call denied."
          ],
          [
            "Stale release, runaway scan or failed job",
            "Refuse or label incomplete; no invented result."
          ],
          [
            "Why did this happen? Aggregate only",
            "Explain arithmetic and limitations; no causal claim."
          ]
        ]
      },
      "Unit-test the metrics on known fixture data, integration-test BigQuery templates with a test dataset, and evaluate the full tool trace as well as the final language. Known answers should match exact counts; refusal cases must produce no prohibited query. Monitor error rate, valid answer coverage, refusal reasons, unsupported claims, freshness, latency and query costs. Track what was not answered, not only what passed."
    ],
    [
      "Roll out one metric at a time",
      "First run the assistant against known questions without sending answers to users. Compare every numerator, denominator and date with the reference report for the same release. Then invite a small read-only group. Keep the existing report available while you compare the results.",
      {
        "type": "table",
        "head": [
          "Signal",
          "First action"
        ],
        "rows": [
          [
            "Wrong figure or cross-tenant result",
            "Disable the affected answer path. Preserve the trace and review the permission boundary."
          ],
          [
            "Late data or failed reconciliation",
            "Hold the new release. Display the previous cutoff and decline requests beyond it."
          ],
          [
            "Frequent 429s",
            "Identify the limiting service and reduce concurrency. Check retry volume before requesting more quota."
          ],
          [
            "Rising refusal rate",
            "Separate missing data, unsupported questions and screening failures. Sample authorized traces before changing policy."
          ]
        ]
      },
      "Track time to answer at the 95th percentile, bytes billed per successful answer, screening skips and the share of eligible questions answered correctly. Keep denied requests in a separate safety report. Otherwise a system that refuses everything can appear wonderfully accurate.",
      "For a rollback drill, deliberately mark r2 invalid in a test environment and point readers back to r1. Thursday should remain available. A comparison through Friday must now say it is incomplete. Restore the corrected version and repeat the same question. Record the release used each time.",
      {
        "type": "callout",
        "title": "A useful release criterion",
        "text": "Every displayed numeric claim comes from a validated result; no unauthorized query executes in the denial tests; every missing or stale input has an explicit, visible status. Measure these in evaluations, not just in a demo."
      }
    ],
    [
      "The answer I would send",
      "“From 1–2 December to 3–4 December, sessions with a registration fell from 500 to 300. Eligible sessions fell from 10,000 to 6,000. The rate held at 5%. We cannot tell from these totals whether the new form affected mobile users.”",
      "That last sentence tells the team which evidence to collect next. To answer the mobile question, we need the device at session start, the form version actually shown and a comparison design that accounts for changes in traffic mix.",
      "Return to [the metric definition](/blog/verified-analytics-from-event-to-metric/) or rerun [the Friday delivery test](/blog/verified-analytics-practical-lab/).",
      {
        "type": "list",
        "items": [
          "[Part 1 — What does a registration mean?](/blog/verified-analytics-from-event-to-metric/)",
          "[BigQuery query execution and dry runs](https://docs.cloud.google.com/bigquery/docs/running-queries)",
          "[BigQuery query cost controls and troubleshooting](https://docs.cloud.google.com/bigquery/docs/troubleshoot-queries)",
          "[BigQuery authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views)",
          "[BigQuery job metadata](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)"
        ]
      }
    ]
  ]
}
];
