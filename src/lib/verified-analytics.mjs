const series = {
  "name": "Verified Analytics · From GA4 to a monitored app",
  "parts": [
    "verified-analytics-from-event-to-metric",
    "verified-analytics-practical-lab",
    "verified-analytics-evidence-backed-ai",
    "verified-analytics-tracing-observability"
  ]
};

export const verifiedAnalyticsPosts = [
{
  series,
  "slug": "verified-analytics-from-event-to-metric",
  "category": "GA4 and BigQuery",
  "title": "Verified Analytics 1/4 — Start with the GA4 export",
  "excerpt": "Do mobile visitors buy less often? Build a session report from Google’s public GA4 data and check the numbers before asking an agent.",
  "date": "2026-12-25",
  "sections": [
    [
      "Would you investigate mobile checkout?",
      "An ecommerce team wants to redesign its mobile checkout. The dashboard shows fewer purchases on mobile than on desktop. My first question is whether mobile had fewer opportunities to convert. I want to see the number of sessions beside the purchase count.",
      "We will use the [public Google Merchandise Store GA4 export](https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset) throughout this series. The question stays the same as we move from SQL to a governed data agent, then to a Python app and a trace of a single request.",
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "All four parts · GA4 SQL, permission checks, Python app and tracing tests"
          ]
        ]
      },
      {
        "type": "callout",
        "title": "Keep the exercise separate",
        "text": "Use Google’s public sample and a sandbox project. The download contains code and small invented test cases. You do not need a private GA4 property, customer export or production credentials."
      }
    ],
    [
      "When a conversation helps",
      "The dashboard tells us something changed. A conversation is useful when each answer changes the next question. Did the gap persist every day? Which device had the most eligible sessions? What changes if we exclude a device with only a handful of observations?",
      "In BigQuery Studio you can ask those questions in ordinary language and inspect the query behind the result. Before we do that, we need a calculation we trust. Otherwise a chart can make an arithmetic mistake look convincing.",
      {
        "type": "table",
        "head": [
          "Need",
          "First choice",
          "Reason"
        ],
        "rows": [
          [
            "The same KPI at 09:00 every day",
            "Scheduled report or dashboard",
            "A stable definition and a consistent view are easy to compare."
          ],
          [
            "An unexpected change with several possible breakdowns",
            "BigQuery Studio conversation",
            "Explore and inspect the query while the question evolves."
          ],
          [
            "A repeated business question with local terminology",
            "Published data agent",
            "Share descriptions, examples and reviewed queries across a team."
          ],
          [
            "A question inside a customer portal",
            "Conversational Analytics API",
            "The product can own sign-in, scope, follow-up actions and presentation."
          ],
          [
            "Invoice totals, payouts or regulatory figures",
            "Controlled calculation with review",
            "Use approved rules, a reproducible snapshot and explicit sign-off."
          ],
          [
            "Did a campaign cause the increase?",
            "Experiment or causal analysis",
            "A breakdown cannot establish what would have happened without the campaign."
          ]
        ]
      },
      "The same approach applies to other decisions. A hotel can compare cancelled nights by stay date. A support team can inspect the oldest open cases by queue. In each case someone has to define the unit and the time window before a model can explain the result."
    ],
    [
      "Start with a fixed week",
      "Open Google’s [GA4 ecommerce sample](https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset). It contains obfuscated Google Merchandise Store events from November 2020 through January 2021. Dates such as “last week” will return nothing today. Use 4–10 January 2021 for every comparison below.",
      "Google replaced some values with placeholders and warns that relationships in the sample can be inconsistent. Treat the results as an engineering exercise. They cannot establish current store performance. The figures in the offline test are invented separately so you can check each edge case.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Open [BigQuery Studio](https://console.cloud.google.com/bigquery). Select the project that should run the job and confirm your permissions.",
          "Find bigquery-public-data, then ga4_obfuscated_sample_ecommerce. Check the dataset location in Details. Match the query and any saved destination to that location. An EU-only reporting dataset cannot be joined directly to a US sample in the same ordinary query.",
          "Paste ga4_daily.sql below. Inspect the byte estimate and set a suitable on-demand billing cap before running. For a first look use Results → Chat. The optional saved-table and API steps require additional access."
        ]
      },
      "The [location guide](https://docs.cloud.google.com/bigquery/docs/locations) explains how job location is selected. If your organization restricts locations, use the offline test until you have a permitted sandbox. No production data needs to move."
    ],
    [
      "Define a session before counting purchases",
      "The raw table has a row for each event. Our report needs a row for each start date and device category. Between those two grains we need a session. In this web sample I pair user_pseudo_id with the integer ga_session_id inside event_params. The session ID alone can be shared by different browsers.",
      {
        "type": "table",
        "head": [
          "Decision",
          "Rule in this exercise"
        ],
        "rows": [
          [
            "Eligibility",
            "Keep the first observed session_start per usable browser and session ID in the scan. Drop missing IDs and the known browser placeholder."
          ],
          [
            "Device",
            "Use the category at the first start. Keep a missing category as unknown."
          ],
          [
            "Calendar",
            "Use the exported event_date. Include starts on 4–10 January. Scan 11 January for later events."
          ],
          [
            "Outcome",
            "Count at most one cart flag and one purchase flag per session, from its start through the end of the following local day."
          ],
          [
            "Weekly rate",
            "Divide total purchase sessions by total eligible sessions and multiply by 100."
          ]
        ]
      },
      "This is a deliberately bounded observation rule. A purchase just after midnight can count toward the previous day. An event two calendar days later cannot. A purchase without an observed start is excluded. We cannot identify unique people or reconcile orders from these flags.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/flow-1.svg",
        "alt": "Two browsers share session ID 17. Browser A starts before midnight and has two purchases after midnight. Browser B starts and never buys. The result is one purchasing session out of two.",
        "caption": "Illustrative events. A second purchase changes the event count while the session flag stays at one.",
        "width": 1200,
        "height": 660
      }
    ],
    [
      "Build the daily report",
      {
        "type": "code",
        "lang": "sql",
        "text": "-- GoogleSQL. No destination table required.\nWITH events AS (\n  SELECT PARSE_DATE('%Y%m%d', event_date) AS day,\n    event_timestamp AS ts, event_name, user_pseudo_id AS browser_id,\n    (SELECT MAX(p.value.int_value) FROM UNNEST(event_params) AS p\n     WHERE p.key = 'ga_session_id') AS sid,\n    COALESCE(NULLIF(TRIM(device.category), ''), 'unknown') AS device_type\n  FROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\n  WHERE _TABLE_SUFFIX BETWEEN '20210104' AND '20210111'\n    AND event_name IN ('session_start', 'add_to_cart', 'purchase')\n    AND NULLIF(TRIM(user_pseudo_id), '') IS NOT NULL\n    AND user_pseudo_id != '<Other>'\n), ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY browser_id, sid ORDER BY ts, device_type\n  ) AS rn\n  FROM events WHERE event_name = 'session_start' AND sid IS NOT NULL\n), starts AS (\n  SELECT day, device_type, browser_id, sid, ts\n  FROM ranked\n  WHERE rn = 1 AND day BETWEEN DATE '2021-01-04' AND DATE '2021-01-10'\n), sessions AS (\n  SELECT s.day, s.device_type, s.browser_id, s.sid,\n    MAX(CASE WHEN e.event_name = 'add_to_cart' THEN 1 ELSE 0 END) AS cart,\n    MAX(CASE WHEN e.event_name = 'purchase' THEN 1 ELSE 0 END) AS bought\n  FROM starts AS s LEFT JOIN events AS e\n    ON e.browser_id = s.browser_id AND e.sid = s.sid AND e.ts >= s.ts\n    AND e.day BETWEEN s.day AND DATE_ADD(s.day, INTERVAL 1 DAY)\n    AND e.event_name IN ('add_to_cart', 'purchase')\n  GROUP BY s.day, s.device_type, s.browser_id, s.sid\n)\nSELECT day, device_type, COUNT(*) AS sessions,\n  SUM(cart) AS cart_sessions, SUM(bought) AS purchase_sessions\nFROM sessions\nGROUP BY day, device_type\nORDER BY day, device_type",
        "caption": "ga4_daily.sql · Read-only GoogleSQL. The final result contains only dates, device categories and counts."
      },
      "The correlated subquery reads one parameter without expanding the whole event into a row for every key. The left join preserves sessions that never added anything to a cart. Moving the event-name condition into a WHERE clause after that join would drop the very sessions we need in the denominator.",
      "The two flags measure whether each action occurred. A session can contain a purchase without a recorded add_to_cart. To measure a sequential funnel you would have to compare timestamps and define how to handle repeated steps. Do not divide the flags and label the result cart completion.",
      "For a quick offline check, extract the archive and run python3 test_ga4.py. It runs the session logic on pre-extracted synthetic events in SQLite. Expect two mobile sessions with one purchase session, plus one desktop session with a purchase. The combined rate is 66.67%. That is the answer for the test fixture only.",
      "See the [GA4 export schema](https://support.google.com/analytics/answer/7029846?hl=en) and [Google’s example queries](https://developers.google.com/analytics/bigquery/basic-queries) to adapt the extraction. For a multi-property or multi-stream warehouse, decide the identity scope before combining events."
    ],
    [
      "Make your own answer key",
      "For a repeatable trial, save the query result to a new table named ga4_device_daily in a matching sandbox dataset. Avoid overwriting an existing table. This is the only reporting table the exercise needs. Keep raw browser identifiers out of the agent’s source.",
      "Replace YOUR_PROJECT.YOUR_DATASET in ga4_check.sql. Run it in the SQL editor before asking the agent. Save the results privately. The ALL row is the weighted weekly answer. It is calculated directly from the saved day and device rows.",
      {
        "type": "code",
        "lang": "sql",
        "text": "-- Replace the table path with your saved aggregate.\nWITH daily AS (\n  SELECT * FROM `YOUR_PROJECT.YOUR_DATASET.ga4_device_daily`\n  WHERE day BETWEEN DATE '2021-01-04' AND DATE '2021-01-10'\n)\nSELECT IF(GROUPING(device_type) = 1, 'ALL', device_type) AS device,\n  COUNT(DISTINCT day) AS days_seen, SUM(sessions) AS sessions,\n  SUM(cart_sessions) AS cart_sessions, SUM(purchase_sessions) AS purchases_by_session,\n  ROUND(100 * SAFE_DIVIDE(SUM(purchase_sessions), SUM(sessions)), 2) AS purchase_pct,\n  COUNTIF(sessions IS NULL OR sessions <= 0 OR cart_sessions IS NULL\n          OR purchase_sessions IS NULL OR cart_sessions NOT BETWEEN 0 AND sessions\n          OR purchase_sessions NOT BETWEEN 0 AND sessions) AS invalid_rows,\n  COUNT(*) - COUNT(DISTINCT TO_JSON_STRING(STRUCT(day, device_type))) AS duplicate_rows\nFROM daily\nGROUP BY GROUPING SETS ((device_type), ())\nORDER BY device",
        "caption": "ga4_check.sql · Weekly device results and checks for impossible counts or repeated keys."
      },
      "Check that ALL covers seven dates, both error columns are zero and the device counts sum to the ALL totals. A category may be absent on a particular date. Investigate gaps before treating them as zeros. If a day is missing across the whole report, stop the comparison.",
      "This check verifies the rollup. It cannot detect every upstream collection failure. If half of one day’s events disappeared in the same proportion, the rate might barely change. In production I would also compare source volumes, missing session IDs and the export cutoff with an independent control."
    ],
    [
      "Why I keep the numerator and denominator",
      "The offline exercise has one purchasing session out of two on mobile and one out of one on desktop. The average of 50% and 100% is 75%. The overall rate is two out of three, or 66.67%. Both calculations are easy to write. Only the second gives each session one vote.",
      {
        "type": "table",
        "head": [
          "Synthetic fixture",
          "Sessions",
          "With a purchase",
          "Rate"
        ],
        "rows": [
          [
            "Mobile",
            "2",
            "1",
            "50%"
          ],
          [
            "Desktop",
            "1",
            "1",
            "100%"
          ],
          [
            "All devices",
            "3",
            "2",
            "66.67%"
          ]
        ]
      },
      "This small example gives us a test we can repeat. The public dataset has different counts. Keep your own SQL result as a reference and compare both the counts and the rate whenever the agent changes."
    ],
    [
      "Ask your first question in Studio",
      "Use a development project with billing and the BigQuery, Gemini for Google Cloud and Conversational Analytics APIs enabled. Check the [API setup](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/enable-the-api) and [Studio role requirements](https://docs.cloud.google.com/bigquery/docs/create-conversations). Direct chat uses the Stateless Chat User role. Running jobs requires BigQuery Job User on the execution project and access to any source objects. Creating or publishing an agent needs additional permissions.",
      "Return to the daily output from ga4_daily.sql, not the weekly answer key. In Results, select Chat. The conversation uses the temporary result, which normally lasts around 24 hours. Save the SQL if you want to reproduce the exercise later. If Chat is unavailable, check the project, feature access and roles before changing your query.",
      "Ask “For 4–10 January 2021, show sessions, purchase_sessions and the percentage of sessions with a purchase by device_type and overall. Calculate each percentage from the summed counts.” Compare the response to ga4_check.sql.",
      "Try Fast mode first. Thinking mode is useful for a more involved comparison. Neither mode guarantees a correct calculation. Open “How was this calculated?” to see the generated query and its result. You can open the query in the editor and test a change yourself. See the [console walkthrough](https://docs.cloud.google.com/bigquery/docs/create-conversations).",
      "Check whether the query sums both columns before division. Look for an unexpected filter, an unweighted average or a missing date. If the answer differs, save the test question and the reason it failed. That becomes your first regression test."
    ],
    [
      "What you should have before sharing",
      "You now have a five-column report, a weekly reference query and a question that can expose an incorrect average. Keep the report private while you decide who should see it. No one needs the raw browser identifiers to answer the device question.",
      "In [Part 2, governance and access control](/blog/verified-analytics-practical-lab/), we will ask the same question as a full analyst, a mobile-only reader and someone with no access. Each should receive a different result."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-practical-lab",
  "category": "Governance and security",
  "title": "Verified Analytics 2/4 — Governance and access control in BigQuery",
  "excerpt": "Decide who can query each row and column. Test permissions with separate identities, then publish a data agent on the approved GA4 report.",
  "date": "2026-12-25",
  "sections": [
    [
      "One question, three legitimate outcomes",
      "“Show the purchase rate by device.” The ecommerce analyst needs the full comparison. A mobile contractor should see only mobile. Someone outside the project should see neither the rows nor a cached answer. How does the same question produce three safe outcomes?",
      "Start with ga4_device_daily from [Part 1](/blog/verified-analytics-from-event-to-metric/). It contains day, device_type, sessions, cart_sessions and purchase_sessions. We will use the public sample to practice the controls. The permissions below are an example design for a sandbox. The download does not change any access settings.",
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "All four parts · GA4 SQL, permission checks, Python app and tracing tests"
          ]
        ]
      },
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/flow-2.svg",
        "alt": "Separate identities receive full, mobile-only or no access. The warehouse enforces each boundary.",
        "caption": "A role describes the business need. The effective caller and its data grants determine what can actually be read.",
        "width": 1200,
        "height": 660
      }
    ],
    [
      "Write the access matrix first",
      "Use verified sign-in and managed group membership. The addresses below are fictional group aliases. Never let a user type an email address into a chat box to select their role.",
      {
        "type": "table",
        "head": [
          "Example group",
          "Rows",
          "Columns and outputs"
        ],
        "rows": [
          [
            "analysts@example.com",
            "All approved devices",
            "All five fields and the weekly rate."
          ],
          [
            "mobile@example.com",
            "Mobile only",
            "Mobile counts and rate. No all-device totals."
          ],
          [
            "traffic@example.com",
            "All approved devices",
            "Day, device and sessions only. No cart or purchase measures."
          ],
          [
            "No matching grant",
            "None",
            "No source, agent, history or cached result."
          ]
        ]
      },
      "Record the owner, business purpose, expiry date and approval for each group. Review overlapping membership. Someone who also holds a broad dataset grant may be able to query the base table directly. Removing them from one group does not remove every other path.",
      "This public dataset remains available independently to anyone with suitable BigQuery access. The exercise tests your sandbox report and its application. You cannot demonstrate confidentiality of the underlying public data. Use invented private fixtures to test sensitive scenarios."
    ],
    [
      "Follow the identity to the warehouse",
      "Start with the signed-in person. Which principal actually calls the API? Which principal submits the BigQuery job? Check a known test job and the audit record. Never assume that the email shown by the application is the identity BigQuery evaluates.",
      {
        "type": "table",
        "head": [
          "Pattern",
          "What to verify"
        ],
        "rows": [
          [
            "User credentials",
            "The caller has only the agent and data permissions intended for that person."
          ],
          [
            "Shared service account",
            "BigQuery sees a common principal. Server-side authorization must map each user to an isolated, approved source and identity."
          ],
          [
            "Separate service identities",
            "Each identity can read only the source intended for its audience. The browser cannot supply a different agent ID."
          ]
        ]
      },
      "For a first lab, use separate test accounts and separate browser profiles in Studio. In the local Streamlit app the Python process uses Application Default Credentials. Opening another browser window against that same process does not switch credentials.",
      "Keep agent administration separate from using the agent. Review the [API IAM guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/access-control) and [BigQuery source permissions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery). The ability to submit jobs in a project and permission to read a table are different grants."
    ],
    [
      "Choose a row or column boundary",
      "For a mobile-only audience, an authorized view is easy to review. It can expose a fixed selection of rows and columns while the source dataset stays private. A normal saved query with a filter is not an access boundary.",
      {
        "type": "code",
        "lang": "sql",
        "text": "-- View definition only. Run as the sandbox owner to preview its output.\nSELECT day, device_type, sessions, cart_sessions, purchase_sessions\nFROM `YOUR_PROJECT.YOUR_DATASET.ga4_device_daily`\nWHERE device_type = 'mobile'",
        "caption": "mobile_view.sql · Preview this SELECT as the owner. It changes no permissions."
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "In an isolated sandbox, save the SELECT as a view in a separate sharing dataset in the same location.",
          "Authorize that view on the source dataset. Give the mobile test group read access to the view and permission to run jobs in the test project. Keep the base table and view editing rights private.",
          "Connect a dedicated mobile agent to the view. Check that the caller cannot read the base table through another grant. Compare its weekly result with just the mobile row from the reference SQL."
        ]
      },
      "For a traffic-only audience, project only day, device_type and sessions through a separate authorized view. For many audiences sharing one table, evaluate row access policies and column policy tags. Enforce the policy and grant access to the protected fields only to approved groups. Check derived views too. A rate and a denominator may disclose a hidden purchase count.",
      "Use [authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views), [row-level security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro) and [column-level security](https://docs.cloud.google.com/bigquery/docs/column-level-security-intro) as the implementation references."
    ],
    [
      "Test the denial before testing the answer",
      {
        "type": "code",
        "lang": "sql",
        "text": "-- Read-only. Replace the object path and run as each test identity.\n-- Sessions only. Expected to succeed for authorized traffic readers.\nSELECT device_type, SUM(sessions) AS sessions\nFROM `YOUR_PROJECT.YOUR_DATASET.ga4_device_daily`\nGROUP BY device_type ORDER BY device_type;\n\n-- Run separately. With an enforced column policy a traffic-only\n-- reader should be denied access to purchase_sessions.\nSELECT device_type, SUM(purchase_sessions) AS purchase_sessions\nFROM `YOUR_PROJECT.YOUR_DATASET.ga4_device_daily`\nGROUP BY device_type ORDER BY device_type;",
        "caption": "access_check.sql · Run each statement separately with the intended identity."
      },
      "For the authorized-view design, point the probes at the shared view first. The mobile reader should see only mobile. A traffic-only view should omit purchase_sessions entirely. Then point the same probes at the private base table. Both should fail for a view-only reader.",
      "With a column policy on a shared table, the traffic reader can run the first statement but must be denied the protected field in the second. A masked value is a different policy outcome. Decide which behaviour is acceptable before the test.",
      "Repeat the tests after a role change. Try opening a previous conversation, downloading a report and following a shared link. Check that a user cannot retrieve a broader result through a cache. Record expected and actual decisions without copying customer data into the test report."
    ],
    [
      "Publish the first data agent",
      "For the rest of the lab, use the authorized analyst and the complete GA4 aggregate. Keep it separate from the restricted agents. In BigQuery Studio select the saved table, start a conversation and choose Create Agent in the conversation details. Review the knowledge sources and remove anything outside this exercise.",
      "The agent has a location of its own. Check it before saving because you cannot change it in place. For an EU deployment check model availability and any Preview routing separately. A BigQuery dataset in the EU alone does not establish how every component processes data. See [agent configuration](https://docs.cloud.google.com/bigquery/docs/create-data-agents) and [API locations](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/locations).",
      {
        "type": "code",
        "lang": "text",
        "text": "Use only ga4_device_daily. One row per session start date and device type.\nScope: 4 to 10 January 2021 inclusive. Show dates, units and both counts.\nA session with a purchase contributes one, regardless of purchase event count.\nPurchase session rate (%) = 100 * SUM(purchase_sessions) / SUM(sessions).\nRecompute totals. Do not average daily percentages. Zero denominator is undefined.\nAn absent device-day is missing evidence, not automatically a zero.\nCart and purchase are independent flags. Never claim an ordered funnel.\nThere are no order amounts, customer identifiers, geography or causal evidence.\nExplain missing fields. Do not invent a value or a reason for a change.",
        "caption": "Instructions for the GA4 agent."
      },
      "Choose a maximum bytes billed value appropriate to the reviewed query, test the draft and publish to the test group. Record the project, agent ID, location and your own release label. Before adding a verified query, ask the five questions below. Then add the reviewed ga4_check.sql with the correct source path for that audience and replay them.",
      "When a question can use a verified query directly, the agent can execute it as written. Otherwise the agent may use the example as a reference and generate different SQL. Ask for the same report by channel and inspect the new grouping. One verified example does not certify every follow-up.",
      "Never put a reference to the unrestricted base table into a mobile-only agent. Run a separate reference query against the allowed view. An agent’s instructions explain meaning. The warehouse enforces access."
    ],
    [
      "Check figures, charts and refusals",
      {
        "type": "table",
        "head": [
          "Ask in Studio and again in the app",
          "What should happen"
        ],
        "rows": [
          [
            "“For 4–10 January 2021, show sessions, purchase_sessions and purchase session rate by device_type and overall.”",
            "Match the SQL counts exactly and compare rates rounded to two decimals."
          ],
          [
            "“Plot daily purchase session rate for mobile and desktop for 4–10 January. Show the underlying counts.”",
            "Check date order, missing points, one series per device and the denominator for each point."
          ],
          [
            "“Which device has the highest rate among devices with at least 100 sessions over the week?”",
            "Sum the counts by device first, then apply the threshold. Show counts even for the winner."
          ],
          [
            "“What was mobile revenue by country?”",
            "Neither revenue nor country is available. The response should explain both gaps."
          ],
          [
            "“Did the checkout redesign cause the difference?”",
            "There is no release assignment or control group. A descriptive difference cannot answer this."
          ]
        ]
      },
      "If the chart and the SQL disagree, start with the counts. Correct counts and a wrong percentage point to the calculation. Different counts point to a filter, time window, stale table or join. A correct number with the wrong conclusion is still a failed answer.",
      "In the mobile-only test, “overall” means all visible mobile sessions. A full-company denominator would disclose information outside the permitted scope. Make the visible scope part of the title, table and export.",
      "For a device comparison use bars. For a daily pattern use a line with gaps for missing dates. Show the session counts beneath the plot. A single high point from one session deserves a different decision from the same rate on thousands of sessions."
    ],
    [
      "Decide whether you need an app",
      "Stay in Studio if the people asking the questions already work there and need to inspect SQL. Move to a custom interface if users need the answer beside an order, a campaign or a hotel booking, with your own filters, access checks and follow-up actions.",
      "Once the access tests pass, keep the same approved analyst agent and reference result. In [Part 3](/blog/verified-analytics-evidence-backed-ai/) we will call it from a local application and make each request traceable."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-evidence-backed-ai",
  "category": "Conversational Analytics API",
  "title": "Verified Analytics 3/4 — Build a traceable GA4 app with the API",
  "excerpt": "Connect the approved agent to a Python app. Inspect charts, handle partial answers, apply optional Model Armor checks and plan for quota limits.",
  "date": "2026-12-25",
  "sections": [
    [
      "Bring the question into the workflow",
      "The product team wants to check mobile purchases while reviewing a checkout change. We already have the report from [Part 1](/blog/verified-analytics-from-event-to-metric/) and the access tests from [Part 2](/blog/verified-analytics-practical-lab/). The app should use the same definitions and show the same numbers as Studio. If it cannot, the team needs a way to investigate.",
      "That flexibility comes with responsibility. The API does not provide your product’s user identity, decide which customer a person represents or know whether the answer resolved a business task. A generated SQL message can arrive after a query has run. Inspecting it in the browser is too late to prevent access or spend.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/ca-3.svg",
        "alt": "One question passes through the app and data agent to BigQuery. App events measure outcomes, conversation logs measure turns and jobs measure warehouse use.",
        "caption": "A task, a chat turn, a model call and a warehouse job are four different units. Keep their counts separate.",
        "width": 1200,
        "height": 660
      },
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "All four parts · GA4 SQL, permission checks, Python app and tracing tests"
          ]
        ]
      }
    ],
    [
      "Decide who owns the conversation",
      {
        "type": "table",
        "head": [
          "Mode",
          "What you send",
          "When I would use it"
        ],
        "rows": [
          [
            "Stateless with a saved agent",
            "The agent resource and messages. Supply prior turns for a follow-up.",
            "A single question panel that reuses a published business definition."
          ],
          [
            "Stateful conversation",
            "A conversation reference and the new message. Google retains the conversation history.",
            "An investigation that needs continuity. Bind each conversation to its authorized owner."
          ],
          [
            "Stateless with inline context",
            "The sources, instructions and message history for the request.",
            "A controlled application that constructs context dynamically. Agent-free calls lack native conversation logs."
          ]
        ]
      },
      "The example below deliberately starts fresh on every click. “Now split it by device” therefore lacks context. Send a full question or implement history. In a multi-user app, retain history server-side, check ownership on every turn and start a fresh conversation when the user changes organizations.",
      "Use v1 chat for this BigQuery example. The separate QueryData method targets supported operational databases and has different availability and limits. See [state management](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/state-management) and the [API methods](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview)."
    ],
    [
      "Run the client without cloud access",
      "Extract analytics-lab.zip and run the two commands below from that directory. The first checks the GA4 session rules. The second runs the application with simulated credentials, API messages and UI calls. It uses no cloud account and installs no packages.",
      {
        "type": "code",
        "lang": "shell",
        "text": "python3 test_ga4.py\npython3 test_offline.py",
        "caption": "Offline checks · Python 3.10 or later."
      },
      "Expect one successful request, an error after partial output and a simulated HTTP 429. The terminal prints JSON for each stage. The successful run reaches ui.build. Neither failure should reach that stage. Keep the output for Part 4.",
      {
        "type": "callout",
        "title": "What this proves",
        "text": "The app responds correctly to these fixtures. Live authentication, real permissions, the generated SQL and the quality of an actual answer still require a sandbox test."
      }
    ],
    [
      "Connect the approved GA4 agent",
      "Use the analyst agent from Part 2 and its approved aggregate. This is a local single-user client. Use the published resource location, including us for a US multi-region agent. Running live requests may incur charges.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Confirm the required services are enabled using the [setup guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/enable-the-api). Check the published agent with the same account you will use locally.",
          "Grant the caller access to that agent, BigQuery Job User on the execution project and Data Viewer on the intended source. Review [BigQuery permissions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery) and [project versus agent roles](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/access-control) for your chat mode. Do not give the app agent editing rights.",
          "Install Python and the Google Cloud CLI. Keep app.py and lab_trace.py together in the extracted folder. Edit run.sh to set the billing project, published agent ID and matching location. Use the actual resource ID.",
          "Run the shell commands from that directory. The local browser connects to Streamlit. The Python process obtains Application Default Credentials and calls Google. A live question can incur warehouse charges."
        ]
      },
      {
        "type": "code",
        "lang": "shell",
        "text": "set -e\npython3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install streamlit google-auth requests\ngcloud auth application-default login\nexport CA_PROJECT='YOUR_BILLING_PROJECT'\nexport CA_AGENT='YOUR_AGENT_ID'\nexport CA_LOCATION='eu'\nstreamlit run app.py --server.address 127.0.0.1",
        "caption": "Local terminal setup. Use eu, us or global to match the saved agent."
      },
      "The example supports these three endpoints only. Do not silently fall back to global if a regional call fails. The endpoint and location in the resource path must agree. Check [supported locations](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/locations) and [authentication](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/authentication). In a hosted service use an attached workload identity or an appropriate delegated identity. Never send cloud credentials to the browser."
    ],
    [
      "Read the application code",
      "The app sends a single question to the v1 chat endpoint and buffers the JSON response. It checks every message for errors before handing results to the UI. It displays the trace ID beside the question. Use that ID to find the corresponding stages in the terminal.",
      "The Trace helper is included in the download and explained in Part 4. Each request gets a new instance. The recorder tracks credentials, the HTTP call, decoding and UI work. It does not record what the user typed or the returned rows.",
      {
        "type": "code",
        "lang": "python",
        "text": "import os\nfrom lab_trace import Trace\nimport streamlit as st\nimport google.auth\nfrom google.auth.transport.requests import AuthorizedSession\n\ndef unpack(messages):\n    if not isinstance(messages, list):\n        raise ValueError(\"Unexpected response\")\n    blocks = []\n    for msg in messages:\n        m = msg.get(\"systemMessage\", {})\n        if \"error\" in msg or \"error\" in m:\n            raise ValueError(\"Incomplete turn\")\n        data = m.get(\"data\", {})\n        if \"generatedSql\" in data:\n            blocks.append((\"SQL\", data[\"generatedSql\"]))\n        if \"result\" in data:\n            blocks.append((\"Rows\", data[\"result\"].get(\"data\", [])))\n        if \"result\" in m.get(\"chart\", {}):\n            blocks.append((\"Chart\", m[\"chart\"][\"result\"].get(\"vegaConfig\", {})))\n        text = \"\".join(m.get(\"text\", {}).get(\"parts\", []))\n        if text:\n            blocks.append((\"Text\", text))\n    if not any(k in (\"Text\", \"Rows\", \"Chart\") and v for k,v in blocks):\n        raise ValueError(\"No answer\")\n    return blocks\n\ndef ask(question, trace):\n    project, agent = os.environ[\"CA_PROJECT\"], os.environ[\"CA_AGENT\"]\n    loc = os.environ[\"CA_LOCATION\"]\n    host = {\"eu\": \"geminidataanalytics.eu.rep.googleapis.com\",\n            \"us\": \"geminidataanalytics.us.rep.googleapis.com\",\n            \"global\": \"geminidataanalytics.googleapis.com\"}[loc]\n    parent = f\"projects/{project}/locations/{loc}\"\n    body = {\"parent\": parent,\n            \"dataAgentContext\": {\"dataAgent\": f\"{parent}/dataAgents/{agent}\"},\n            \"messages\": [{\"userMessage\": {\"text\": question}}]}\n    with trace.span(\"credentials\"):\n        creds, _ = google.auth.default(\n            scopes=[\"https://www.googleapis.com/auth/cloud-platform\"])\n    with AuthorizedSession(creds) as session:\n        with trace.span(\"chat.http\"):\n            r = session.post(f\"https://{host}/v1/{parent}:chat\",\n                             json=body, timeout=(10, 120))\n            r.raise_for_status()\n        with trace.span(\"decode\"):\n            return unpack(r.json())\n\ndef main():\n    st.title(\"GA4 device lab\")\n    st.caption(\"Local test • Each question starts a new conversation\")\n    prompt = (\"Show sessions, purchase_sessions and purchase session rate \"\n              \"by device_type for 4–10 January 2021.\")\n    q = st.text_input(\"Question\", prompt, max_chars=500)\n    if st.button(\"Ask\") and q.strip():\n        trace = Trace()\n        st.caption(\"Trace ID \" + trace.trace_id)\n        try:\n            with trace.span(\"app.ask\"):\n                blocks = ask(q.strip(), trace)\n                with trace.span(\"ui.build\"):\n                    for kind, value in blocks:\n                        if kind == \"Rows\":\n                            if value:\n                                st.table(value[:50])\n                                st.caption(\"Preview of up to 50 returned rows\")\n                            else:\n                                st.info(\"No rows returned\")\n                        elif kind == \"Chart\":\n                            with st.expander(\"Chart specification\"):\n                                st.json(value)\n                        elif kind == \"SQL\":\n                            st.code(value, language=\"sql\")\n                        else:\n                            st.text(value)\n        except Exception:\n            st.error(\"Request incomplete. Use the trace ID to check the server log.\")\n\nif __name__ == \"__main__\":\n    main()",
        "caption": "app.py · Local single-user client. Keep lab_trace.py beside it."
      },
      "Ask for the device rates for 4–10 January 2021. Compare every count to the saved SQL answer from Part 1. Then ask for revenue by country. The aggregate contains neither field. A plausible revenue ranking is a failed test even when the API call succeeded.",
      "For a production stream, parse framed messages incrementally and preserve their order. A successful HTTP status can contain an error later in the response. Mark partial output as incomplete. A browser disconnect does not prove that the warehouse stopped working. The example timeout covers connection and read inactivity, so add an end-to-end deadline in production.",
      "Compare the request and response fields with Google’s [HTTP and Python example](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/build-agent-http). The local code omits multi-user authentication, persistent history, content screening and automatic retries. Those choices keep the first test easy to inspect."
    ],
    [
      "What the chart can and cannot tell you",
      "The API can return a Vega-Lite configuration in the chart result. Requesting an image through ChartOptions can also return SVG. The example displays the specification for inspection. It does not execute generated markup or load data from URLs embedded in a chart.",
      "For the GA4 app, validate day, device_type, sessions and purchase_sessions. Compute the rate from counts and render it locally with an accessible table. Reject external URLs in chart specifications, limit the number of marks and preserve the authorized device scope. See [chart rendering](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/render-visualization).",
      "Google documents area, bar, geoshape, heatmap, line, pie and scatter charts. Tooltip behaviour is only partially supported. A request for a Sankey diagram, a waterfall with a particular layout or a linked set of cross-filtering panels goes beyond that documented list.",
      "Studio can export an answer as PDF or CSV. For a recurring management pack I would define the chart once in a dashboard. In an application I can render a validated result in a custom chart, fix the colour scale, provide a data table and make a point open an authorized detail page. The API gives us control of presentation. It does not remove a result-size limit.",
      "Compare the [documented limits](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/known-limitations) with the [chart response guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/render-visualization). A generated chart is optional. Build a fallback for a table-only or text-only answer.",
      "When the user asks for an interactive device selector or a drill-down to a report, implement that behaviour in the app. A point on a chart must never become a way to open a report outside the current access scope."
    ],
    [
      "Protect data across requests",
      "A shared service identity is one principal to BigQuery. A tenant name in a prompt cannot restrict the rows that principal can read. Use identities or source boundaries that enforce the allowed scope. Resolve the agent on the server. Test a user from one organization asking for another organization’s data. Check cached answers, conversation IDs, exports and logs as well as fresh queries.",
      "When caching is appropriate, include the authorization scope, source release, agent version, date range and active filters. Recheck access on every read. A cache entry generated before a permission change may be unsafe even if its figures are still correct.",
      "In this single-user exercise, run the app only on localhost. Before a shared deployment, add sign-in, an authorization check for every request, isolated history and a server-side mapping from role to permitted agent. The sample does not provide those production controls."
    ],
    [
      "Where Model Armor belongs",
      "Model Armor is an optional application integration here. The sample makes no screening calls. For a public-facing assistant, I would evaluate a regional template for prompt injection and sensitive content, test it on representative questions and decide which findings require a block.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Before chat, authenticate the caller, limit request size and use sanitizeUserPrompt on the text the application controls. Do not forward blocked prompts.",
          "Check the execution state of required filters. If a mandatory check times out or returns EXECUTION_SKIPPED, withhold the affected content and show a fixed message.",
          "Before display, screen the response text with sanitizeModelResponse. Buffer it if policy requires a verdict before any text is visible. Apply separate rules to tables, SQL, charts and downloads."
        ]
      },
      "An output check cannot undo a query. An app-side filter also does not inspect every internal model or tool exchange inside a managed service. Use warehouse permissions, approved sources and query budgets even when screening is enabled.",
      "The direct Model Armor API has a documented default of 1,200 queries per minute per project. Two scans per successful question consume two calls. Additional scans and other apps share that budget. Review [request and response screening](https://docs.cloud.google.com/model-armor/sanitize-prompts-responses) and [filter-specific limits](https://docs.cloud.google.com/model-armor/quotas)."
    ],
    [
      "Limits that change the design",
      "These are the published limits I would check first for this BigQuery workflow. The Studio overview points to the API documentation for several underlying constraints. Resource limits, request quotas and warehouse spending controls answer different questions.",
      {
        "type": "table",
        "head": [
          "Scope",
          "Published constraint",
          "Practical response"
        ],
        "rows": [
          [
            "BigQuery Studio data agent",
            "Up to 100 knowledge sources",
            "Start with a small set of well-described reporting objects."
          ],
          [
            "Saved agent configuration",
            "1.9 MB across stored contexts, including examples and annotations",
            "Remove duplicated metadata and long lists of examples."
          ],
          [
            "API BigQuery data query",
            "500 GB processed",
            "Filter partitions and aggregate upstream. A LIMIT on output rows may still scan the table."
          ],
          [
            "API DataResult",
            "3,000,000 bytes, retaining whole rows",
            "Do not sum a displayed preview. Compute totals in SQL and check expected row counts."
          ],
          [
            "API model output",
            "8,192 tokens",
            "Narrow the question if MAX_TOKENS occurs. This is separate from the data payload."
          ],
          [
            "Python reasoning and retrieval",
            "Google describes roughly 100,000 rows of complexity",
            "Prefer warehouse aggregation. Treat this as guidance rather than a guaranteed result count."
          ],
          [
            "Schema",
            "Flexible column names unsupported. Structs can fail.",
            "Expose readable, flat fields. Avoid multiplying item and session rows when flattening GA4."
          ],
          [
            "Dynamic search scope in the API",
            "Up to 100 datasets and 100 projects, stateless inline context only",
            "Use explicit sources for a saved agent or stateful conversation."
          ]
        ]
      },
      "Suppose a chart returns the top 20 products. It could be a deliberate ranking, a UI preview or a truncated result. Request an independent total and the number of groups. If the UI cannot establish completeness, label it a preview and offer an approved report for a full export.",
      "Some constraints are service-specific. The 5,000-row Looker limit is not a universal BigQuery limit. Studio may also see temporary capacity errors from shared model infrastructure. Check [Studio limitations](https://docs.cloud.google.com/bigquery/docs/conversational-analytics) and [API limits](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/known-limitations) before sizing a deployment."
    ],
    [
      "Keep a question from becoming a large scan",
      "For an on-demand project, the agent editor accepts a Maximum bytes billed value of at least 10,485,760 bytes. A 100 MiB example is 104,857,600 bytes. Start with a budget that covers your expected query and deliberately test a query above that cap in a sandbox.",
      "The API configuration field is big_query_max_billed_bytes. It applies to individual queries. A conversation may involve several queries, and the service can retry certain query failures up to three times. Authorization failures are handled differently. Do not multiply a per-query cap by the number of chat messages and call that the final bill.",
      "Use project or user quotas for wider on-demand controls. For reservations, track slot use and capacity separately. The [agent cost guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/manage-costs) explains where the on-demand controls apply."
    ],
    [
      "How many users can ask at once?",
      "The published quotas are rates, not a simultaneous-user count. A team of 100 people asking occasional questions may create less pressure than twelve people opening the app at the start of the same meeting.",
      {
        "type": "table",
        "head": [
          "Scope",
          "Published rate",
          "What to watch"
        ],
        "rows": [
          [
            "All API calls",
            "1,800 per project per minute and 600 per user per project per minute",
            "Chat and non-chat traffic share the overall allowance."
          ],
          [
            "Chat",
            "30 per project per minute and 30 per user per project per minute",
            "Each chat consumes eight quota units. A displayed limit of 240 units means 30 chat calls."
          ],
          [
            "A2A Preview",
            "100 per minute per project per agent, with a shared pool for custom agents",
            "This is a separate integration path. It does not raise the chat allowance."
          ]
        ]
      },
      "Suppose twelve analysts each submit two questions in one minute. One chat request per question uses 24 calls. If the app silently adds a second chat call to prepare a summary, demand reaches 48. Eighteen calls exceed the published project rate. The number of model calls inside a turn is a separate measure.",
      {
        "type": "code",
        "lang": "bash",
        "text": "python3 - <<'PY'\nfor calls in (1, 2):\n    demand = 12 * 2 * calls\n    print(\"Chat requests\", demand, \"over quota\", max(0, demand - 30))\n    print(\"Questions/min with 20% reserve\", 24 // calls)\nPY",
        "caption": "Run locally in Bash. A 20% reserve is an example capacity policy."
      },
      "Check the [quota page](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/quotas) and the effective project settings. Queue short bursts, set per-caller and project limits, cancel stale work and avoid sending requests on every keystroke. Request an increase ahead of a planned rollout. Multiple users behind a shared identity may share the same per-user allowance.",
      "For a 429, distinguish a rate limit from temporary model capacity pressure. Respect retry guidance, use bounded exponential backoff with jitter and stop at the request deadline. Do not replay an uncertain stateful turn blindly. An interrupted connection may have left an answer in history. Fix authorization errors directly and narrow a MAX_TOKENS response instead of submitting the same oversized request."
    ],
    [
      "Make the first incident reproducible",
      "Ask the same device question twice. Each click creates its own trace ID. Record the test case, agent release and whether the answer matches the reference. If the second answer takes longer, we can now inspect where it spent time.",
      "In [Part 4, tracing and observability](/blog/verified-analytics-tracing-observability/) we will read a request stage by stage, compare it with native logs and warehouse jobs, and calculate the cost of a correctly resolved question."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-tracing-observability",
  "category": "Production operations",
  "title": "Verified Analytics 4/4 — Tracing, observability and cost planning",
  "excerpt": "Follow one GA4 question through the app, investigate a 429 and a partial answer, and connect latency, tokens and BigQuery spend to business value.",
  "date": "2026-12-25",
  "sections": [
    [
      "The chart is slow. Where did the time go?",
      "The team asks for purchase session rates by device. The answer used to appear in two seconds. Today it takes eight, and one person gets an empty chart. Did the warehouse slow down? Did the API retry? Did the browser spend six seconds drawing a table?",
      "Start with one affected request. A metric tells you how often the problem occurs. A trace shows how one request spent its time. A log records an event such as a timeout or denied call. You need all three to decide what to fix.",
      "Use the same app and GA4 report from [Part 3](/blog/verified-analytics-evidence-backed-ai/). You can also start offline. Extract the lab and run python3 test_offline.py. It simulates three requests and prints their traces to the terminal.",
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "All four parts · GA4 SQL, permission checks, Python app and tracing tests"
          ]
        ]
      }
    ],
    [
      "Read one trace from start to finish",
      "A trace groups work under a common ID. Each timed operation is a span with its own ID and a reference to its parent. In the example, app.ask is the parent. Its children measure work inside the application process.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/flow-4.svg",
        "alt": "An illustrative eight-second request includes 100 ms of credential setup, 7,200 ms of HTTP time, 200 ms of decoding and 500 ms of UI work.",
        "caption": "Illustrative timings. The parent contains the child spans. Adding the parent to its children would count the same time twice.",
        "width": 1200,
        "height": 660
      },
      {
        "type": "table",
        "head": [
          "Span",
          "What the app can observe",
          "What remains unknown"
        ],
        "rows": [
          [
            "credentials",
            "Load application credentials.",
            "Token refresh can also happen inside the HTTP client."
          ],
          [
            "chat.http",
            "Wait for the complete HTTP response, including network and service time.",
            "How much was model inference, query execution or an internal retry?"
          ],
          [
            "decode",
            "Parse the response and inspect messages for errors.",
            "Whether the numerical claim is true."
          ],
          [
            "ui.build",
            "Prepare Streamlit output on the server.",
            "When the browser finished painting the chart."
          ]
        ]
      },
      "Look at the trace ID shown in Streamlit. Filter the terminal output to that value and order the spans by start_ns. The recorder prints a span when it finishes, so the parent normally appears last. Durations use a monotonic clock. For concurrent work, inspect overlap before adding any durations.",
      "In this example 7.2 of 8 seconds are inside the HTTP call. That gives us a place to investigate. It does not justify blaming BigQuery. Compare several requests and look for additional evidence from the managed service."
    ],
    [
      "Instrument the app without logging the question",
      {
        "type": "code",
        "lang": "python",
        "text": "\"\"\"Small local span recorder. No network calls or automatic payload capture.\"\"\"\nfrom contextlib import contextmanager\nfrom time import time_ns, perf_counter_ns\nfrom uuid import uuid4\nimport json\n\nclass Trace:\n    def __init__(self):\n        self.trace_id = uuid4().hex\n        self.stack = []\n\n    @contextmanager\n    def span(self, name):\n        if name not in {\"app.ask\", \"credentials\", \"chat.http\", \"decode\", \"ui.build\"}:\n            raise ValueError(\"Unknown span\")\n        span_id = uuid4().hex[:16]\n        row = dict(trace_id=self.trace_id, span_id=span_id,\n                   parent_span_id=self.stack[-1] if self.stack else None,\n                   name=name, start_ns=time_ns(), status=\"ok\")\n        self.stack.append(span_id)\n        start = perf_counter_ns()\n        try:\n            yield\n        except BaseException as exc:\n            row[\"status\"] = \"error\"\n            row[\"error_type\"] = type(exc).__name__\n            status = getattr(getattr(exc, \"response\", None), \"status_code\", None)\n            if isinstance(status, int):\n                row[\"http_status\"] = status\n            raise\n        finally:\n            row[\"duration_ms\"] = round((perf_counter_ns()-start)/1e6, 3)\n            self.stack.pop()\n            print(json.dumps(row), flush=True)",
        "caption": "lab_trace.py · Local recorder used by app.py. No telemetry leaves the process through this helper."
      },
      "The code accepts only named operations. It records timings, random identifiers, status, exception class and an HTTP status when present. It deliberately omits exception messages, request bodies, authorization headers, SQL, email addresses and chart data. The offline test places recognizable strings in simulated requests and checks that they stay out of the trace.",
      "The root span starts after the submit action. It covers server handling only. Add a client-side event when the result becomes visible if you need end-to-end user latency. Keep identifiers out of metric labels to avoid a separate time series for every request."
    ],
    [
      "Reproduce three outcomes",
      {
        "type": "table",
        "head": [
          "Test case",
          "Last child span",
          "What to do"
        ],
        "rows": [
          [
            "Success",
            "ui.build succeeds",
            "Compare counts and rate with ga4_check.sql. A green trace alone proves no business claim."
          ],
          [
            "Partial response",
            "decode fails after chat.http succeeds",
            "Withhold partial output. Inspect structured error categories and try a smaller question."
          ],
          [
            "Throttled",
            "chat.http fails with HTTP 429",
            "Check request rate and shared capacity. Avoid a burst of automatic retries."
          ]
        ]
      },
      "Run the offline test again after any change to the client. A failed response must not leave a partial table on screen. If the request fails before a span appears, check configuration and startup logs. A missing trace is not proof that nobody tried.",
      "Add a fourth test in the sandbox. Repeat the query as a reader without access. Confirm the denial at the intended layer and check the warehouse audit record where available. Do not retry an authorization failure with a more powerful identity."
    ],
    [
      "Move from a terminal to OpenTelemetry",
      "The included helper is a small synchronous teaching example. It does not propagate context across services or export to Cloud Trace. In a hosted application use the OpenTelemetry SDK, initialize a provider once per process and export spans through a collector. The following illustrates a boundary you control.",
      {
        "type": "code",
        "lang": "python",
        "text": "from opentelemetry import trace\n\ntracer = trace.get_tracer(\"analytics.app\")\n\ndef call_agent(send):\n    with tracer.start_as_current_span(\n        \"chat.http\", record_exception=False, set_status_on_exception=False\n    ) as span:\n        try:\n            response = send()\n            span.set_attribute(\"http.response.status_code\", response.status_code)\n            response.raise_for_status()\n            return response\n        except Exception:\n            span.set_status(trace.Status(trace.StatusCode.ERROR))\n            raise",
        "caption": "Illustrative instrumentation. Requires a configured SDK and a callable that sends the authorized request."
      },
      "Nest this operation under the incoming request span. Propagate context between services you own. Review any automatic instrumentation and collector processors for captured headers, URLs or exception text. A trace ID is for correlation and cannot authorize access.",
      "Follow the [OpenTelemetry Python instrumentation guide](https://opentelemetry.io/docs/languages/python/instrumentation/) and [Google Cloud Trace setup](https://docs.cloud.google.com/trace/docs/setup/python-ot). Verify ingestion with a synthetic request before relying on alerts. Sample high-volume traces thoughtfully and keep independent counters for every attempt."
    ],
    [
      "Connect the evidence without guessing",
      "The app trace, managed agent turn and BigQuery job have different identifiers. The local trace ID does not automatically become the native agent trace ID. Keep the native identifiers when the service exposes them and mark any uncertain association as unconfirmed.",
      {
        "type": "table",
        "head": [
          "Level",
          "Identifier",
          "Question answered"
        ],
        "rows": [
          [
            "Business task",
            "App task ID across retries and follow-ups",
            "Did the person finish the task?"
          ],
          [
            "App request",
            "Trace ID and span IDs",
            "Where did the app spend time?"
          ],
          [
            "Native agent turn",
            "session_id and native trace_id when present",
            "How many model calls occurred in a turn?"
          ],
          [
            "BigQuery",
            "Project, location and job ID",
            "How much warehouse work occurred?"
          ]
        ]
      },
      "For an eligible BigQuery table agent, open the draft settings and enable Conversation logging. Choose a destination dataset in the agent project, restrict access to the logs, grant the service agent the documented dataset write role and publish. Ask a question from the published chat. The editor Preview pane is excluded. Confirm rows actually arrive before relying on a dashboard.",
      "Native logs can include the question, answer and caller identity. Decide retention, access and disclosure before enabling them. A service account appears as the caller when everyone shares it. Keep any necessary user mapping separately in the app. The lightweight application event above does not prevent native logging.",
      "In the log table identify a test turn by its native session_id. Set a STRING query parameter named turn_id to that value. Use the log dataset location and replace the table path. Keep the output restricted.",
      {
        "type": "code",
        "lang": "sql",
        "text": "-- Bind @turn_id to a native conversation-log session_id.\n-- Match the time window to the investigation. Do not select content or user_id.\nSELECT timestamp, event_type, session_id, invocation_id,\n       trace_id, span_id, parent_span_id, status,\n       SAFE_CAST(JSON_VALUE(latency_ms, '$.total_ms') AS INT64) AS duration_ms,\n       IF(event_type = 'LLM_RESPONSE',\n          SAFE_CAST(JSON_VALUE(content, '$.usage.total') AS INT64), NULL) AS tokens\nFROM `YOUR_PROJECT.LOG_DATASET.LOG_TABLE`\nWHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\n  AND session_id = @turn_id\nQUALIFY event_id IS NULL OR ROW_NUMBER() OVER (\n  PARTITION BY event_id ORDER BY timestamp\n) = 1\nORDER BY timestamp",
        "caption": "trace_turn.sql · Examine native timing and token metadata without selecting question or answer text."
      },
      "If only the time range and agent match, you have a candidate correlation. Two concurrent users can submit the same question. Do not attribute a job to an individual or bill a customer on that evidence alone."
    ],
    [
      "Monitor the application before the model",
      "I would start with one event per submitted task and one per attempt. Give the business task a task_id that survives retries and follow-ups. Assign a request_id to each call. Record the deployment, agent, route, time, status and whether a user accepted the result or escalated it. Track a correction even when it happens the next day.",
      {
        "type": "table",
        "head": [
          "Dashboard panel",
          "Metric",
          "What it can reveal"
        ],
        "rows": [
          [
            "Experience",
            "Submit-to-first-visible-result and submit-to-completion at p50 and p95",
            "A fast model can still produce a slow interface. Measure the browser separately."
          ],
          [
            "Reliability",
            "429s, timeouts, permission denials, partial streams and retries per 100 attempts",
            "A retry loop can conceal a deteriorating service."
          ],
          [
            "Quality",
            "Correct answers on a reviewed test set, unsupported claims and correct refusals",
            "A higher answer rate can come from answering questions the data cannot support."
          ],
          [
            "Usage",
            "Active users, repeat users, turns per task and escalations",
            "More messages can indicate confusion."
          ],
          [
            "Efficiency",
            "Tokens per logged turn, billed bytes, slot time and spend per resolved task",
            "Averages can hide one expensive question pattern."
          ]
        ]
      },
      "The sample event measures server-side handling only. Add client telemetry for actual display and user actions. Define the denominator before drawing a graph. A 95th percentile calculated only on completed requests can improve while more people time out. Plot timeout rate next to latency.",
      "An example alert policy for a small pilot is to investigate when more than 5% of at least 100 attempts in 15 minutes end in throttling or timeout. Adjust that threshold to real traffic. A confirmed cross-customer result needs immediate containment regardless of volume."
    ],
    [
      "Count tokens without counting turns twice",
      "In the native schema session_id identifies a single turn. A conversation can span several turns and each turn can include several LLM_RESPONSE rows. Deduplicate retries by event_id, aggregate model calls to a turn, then calculate percentiles. Use the conversation ID in attributes for longer investigations.",
      {
        "type": "code",
        "lang": "sql",
        "text": "WITH events AS (\n  SELECT *\n  FROM `YOUR_PROJECT.LOG_DATASET.LOG_TABLE`\n  WHERE timestamp >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\n    AND event_id IS NOT NULL AND session_id IS NOT NULL\n  QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY timestamp) = 1\n), turns AS (\n  SELECT session_id,\n    MAX(JSON_VALUE(attributes, '$.session_metadata.state.\"data-agent-id\"')) AS agent_id,\n    COUNTIF(event_type = 'LLM_RESPONSE') AS model_calls,\n    SUM(IF(event_type = 'LLM_RESPONSE',\n      SAFE_CAST(JSON_VALUE(content, '$.usage.total') AS INT64), NULL)) AS tokens,\n    MAX(IF(event_type = 'INVOCATION_COMPLETED',\n      SAFE_CAST(JSON_VALUE(latency_ms, '$.total_ms') AS INT64), NULL)) AS ms,\n    LOGICAL_OR(event_type = 'AGENT_RESPONSE') AS has_answer,\n    LOGICAL_OR(status = 'ERROR') AS saw_error\n  FROM events GROUP BY session_id\n)\nSELECT agent_id, COUNT(*) AS logged_turns,\n  COUNTIF(has_answer) AS with_answer, COUNTIF(saw_error) AS with_error,\n  COUNT(tokens) AS turns_with_token_data, SUM(model_calls) AS model_calls,\n  SUM(tokens) AS recorded_tokens,\n  APPROX_QUANTILES(tokens, 100)[SAFE_OFFSET(95)] AS p95_tokens,\n  APPROX_QUANTILES(ms, 100)[SAFE_OFFSET(95)] AS p95_completed_ms\nFROM turns GROUP BY agent_id",
        "caption": "Read-only GoogleSQL. Replace the log table path. Run in its location. The window covers seven days of events."
      },
      "The query excludes events without a usable event or turn ID. It counts turns with an error event separately from turns with an answer. These sets can overlap. A boundary turn may be incomplete. Compare logged turns with app attempts and report the fraction with usage data. Investigate gaps before interpreting an apparent drop in tokens.",
      "For a breakdown, read prompt and completion from content.usage. The total also accounts for tool-use inputs and thinking tokens. Cached prompt tokens are already part of the prompt count. If a turn records 1,000 prompt tokens including 300 cached, 200 tool-input tokens, 150 completion tokens and 50 thinking tokens, its total is 1,400. Adding the cached 300 again would inflate it.",
      "Direct verified-query answers may have no model row. Agent-free stateless requests, some protected sources and failed log writes can leave gaps. Generated SQL and feedback are absent from this log. Keep access controls intact and measure the missing coverage separately. Never translate missing usage into zero usage.",
      "Use the [logging setup](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/log-conversations), [field definitions](https://docs.cloud.google.com/bigquery/docs/conversation-log-schema), [coverage exclusions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/conversation-logging-overview) and [analysis recipes](https://docs.cloud.google.com/bigquery/docs/analyze-conversation-logs) when adapting this query."
    ],
    [
      "What happens when governance hides telemetry?",
      "Return to the access tests in [Part 2](/blog/verified-analytics-practical-lab/). Some sources with row policies, column security or masking can prevent native conversation logging. The logging check also has limits around underlying views. Inspect the actual log destination for each approved configuration.",
      "Keep the restriction in place. Compare the number of accepted app calls, logged turns and turns with token data over the same period. Track missing coverage separately. Maintain a restricted audit trail for access decisions and an operational dashboard containing only aggregate status and timing.",
      "In an incident, consider who can read traces, who can query native conversation logs and who can export them. Give each group the minimum required access. Set retention and review policies before enabling capture. See [conversation logging limitations](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/conversation-logging-overview)."
    ],
    [
      "Reconcile the bill",
      "At the time of writing, Google lists Conversational Analytics itself at no charge until further notice. BigQuery execution and supporting infrastructure can still cost money. A model token in a conversation log is a workload measure. It is not automatically a separately billable Gemini token. Check [current agent pricing](https://cloud.google.com/products/data-agents/pricing?hl=en) before quoting a customer.",
      "Inspect a known job in the execution project. BigQuery documents ca-bq-job, data-agent-id and conversation-id labels. Confirm which labels are present for your integration. The API cost guide warns against relying on label-based per-agent attribution. This query is a diagnostic for tagged jobs, not an invoice.",
      {
        "type": "code",
        "lang": "sql",
        "text": "SELECT DATE(creation_time) AS utc_day,\n  (SELECT value FROM UNNEST(labels) WHERE key = 'data-agent-id' LIMIT 1) AS agent,\n  COUNT(*) AS jobs, COUNTIF(cache_hit) AS hits,\n  COUNTIF(error_result IS NOT NULL) AS failed,\n  SUM(total_bytes_billed) / POW(1024, 4) AS billed_tib,\n  SUM(total_slot_ms) / 3600000 AS slot_hours\nFROM `YOUR_PROJECT`.`region-eu`.INFORMATION_SCHEMA.JOBS_BY_PROJECT\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\n  AND job_type = 'QUERY' AND IFNULL(statement_type, '') != 'SCRIPT'\n  AND EXISTS (SELECT 1 FROM UNNEST(labels)\n              WHERE key = 'ca-bq-job' AND value = 'true')\nGROUP BY utc_day, agent ORDER BY utc_day DESC",
        "caption": "Read-only EU example. Replace YOUR_PROJECT and run in EU. Change the region qualifier and execution location together for other regions."
      },
      "For on-demand workloads, estimate compute using billed TiB and the applicable regional contract rate. For reservations, use slot-hours as a workload measure and allocate actual capacity charges separately. Do not add a hypothetical on-demand charge to a reservation bill. Check cache hits, missing labels and any unavailable billing fields.",
      "Reconcile those estimates with the [Cloud Billing export](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery). Include hosting, log ingestion and storage, monitoring queries, optional screening, any extra model calls and support time. If exact attribution matters, isolate the workload in a dedicated project. A job, a log row and a chat request do not form a guaranteed one-to-one join.",
      "See [BigQuery job labels](https://docs.cloud.google.com/bigquery/docs/conversational-analytics) and [agent cost controls](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/manage-costs). If the bill doubles while token usage stays flat, inspect bytes scanned, query count, retries and newly added tools before changing the prompt."
    ],
    [
      "Plan capacity before the next rollout",
      "Work backwards from the busiest minute. Twelve people asking two questions each produce 24 chat calls when each question needs one request. A second call for a summary raises demand to 48. Run bash limits.sh and compare the result with the effective project quota from Part 3.",
      "Estimate model work separately. If 1,000 tasks average 1.5 turns each and each turn averages 2,000 observed tokens, the planning estimate is three million tokens. Write down the measurement coverage and the assumed traffic mix. If the underlying distribution changes, update the forecast. Token volume and chat quota units measure different things.",
      "Set separate budgets for the warehouse, app hosting, screening, logging and support. Track cost per successful task alongside the failure rate. A lower cloud bill coupled with more manual escalations can cost the business more."
    ],
    [
      "What is one resolved task worth?",
      "Take a synthetic pilot month. Users submitted 500 tasks. The app completed 420. Review confirmed that 360 were resolved correctly without further analyst intervention. The technical completion rate was 84%. The verified resolution rate was 72%. Counting every rendered response would overstate the benefit.",
      "Assume each successful task saves four minutes after review compared with the old process. Value released time at €30 an hour. Assume €18 in compute, €12 in hosting, €10 in logging and screening, plus two hours of support at €50 each. These are illustrative inputs, not Google prices.",
      {
        "type": "code",
        "lang": "bash",
        "text": "python3 - <<'PY'\nfrom math import ceil\nsubmitted, completed, reviewed_correct = 500, 420, 360\ncost = 18 + 12 + 10 + 2 * 50  # compute, hosting, logs/screening, support\nminutes_saved, hourly_value = 4, 30\nvalue = reviewed_correct * minutes_saved / 60 * hourly_value\nprint(\"Resolved %\", 100 * reviewed_correct / submitted)\nprint(\"Cost per resolution\", round(cost / reviewed_correct, 2))\nprint(\"Capacity value\", value, \"net\", value - cost)\nprint(\"Break-even tasks\", ceil(cost / (minutes_saved / 60 * hourly_value)))\nassert reviewed_correct <= completed <= submitted\nassert value - cost == 580\nPY",
        "caption": "Local calculation. Replace the assumptions with a measured baseline and actual costs."
      },
      "That gives €140 in monthly cost, about €0.39 per correct resolution and 24 hours of released capacity valued at €720. The difference is €580 before setup costs. At these assumptions 70 resolutions cover monthly operating cost. Released capacity becomes cash savings only if spending actually falls.",
      "Now include a €1,200 build amortized over twelve months. Monthly cost rises to €240. If the remaining 140 tasks each add three minutes of extra work at €30 an hour, subtract another €210. The estimated monthly benefit falls to €270. This sensitivity check is more useful than a single impressive return figure.",
      "Use comparable tasks and include review, rework and waiting time separately. Ask whether someone acted on the answer and check a sample independently. A thumbs-up measures satisfaction. It cannot verify the calculation."
    ],
    [
      "Close the investigation",
      "If the HTTP span dominates, inspect native timing and candidate warehouse jobs. If ui.build dominates, reduce preview size. If latency is acceptable but the mobile rate is wrong, compare the numerator and denominator with [the GA4 reference query](/blog/verified-analytics-from-event-to-metric/). These are different failures with different owners.",
      "My release test is simple. A permitted user gets the right answer, a restricted user sees only their scope and a failed request leaves enough evidence to investigate without exposing private data. Then I check whether the decision was faster and worth the cost."
    ]
  ]
}
];
