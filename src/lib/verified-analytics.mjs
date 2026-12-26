export const verifiedAnalyticsPosts = [
  {
    "slug": "verified-analytics-from-event-to-metric",
    "category": "Part 1 of 3 · Reporting",
    "title": "Why two reports show different conversion rates",
    "excerpt": "Marketing reports 5%. The product team reports 2.5%. Which figure belongs in the weekly review, and how should an AI assistant answer?",
    "date": "2026-12-26",
    "series": {
      "name": "Verified Analytics",
      "parts": [
        "verified-analytics-from-event-to-metric",
        "verified-analytics-practical-lab",
        "verified-analytics-evidence-backed-ai"
      ]
    },
    "sections": [
      [
        "Would you double the mobile budget?",
        "Imagine a Monday meeting at an online store. Marketing wants to run another mobile promotion. Its spreadsheet shows a 5% purchase rate across the two campaign days. The product dashboard shows 2.5%. The campaign needs 4% to justify another round of spending.",
        "The analyst checks the dates, the mobile filter and the last refresh. They match. So do the counts. Here is the entire disagreement in two rows of illustrative data.",
        {
          "type": "table",
          "head": [
            "Campaign day",
            "Mobile sessions",
            "Sessions with a purchase",
            "Rate"
          ],
          "rows": [
            [
              "Saturday",
              "100",
              "8",
              "8%"
            ],
            [
              "Sunday",
              "1,100",
              "22",
              "2%"
            ]
          ]
        },
        "Marketing gave each day one vote. The average of 8% and 2% is 5%. The dashboard gave each session one vote. Thirty of the 1,200 sessions included a purchase, or 2.5%. Sunday brought eleven times as much traffic as Saturday.",
        "If the hurdle is four purchasing sessions per hundred visits, the campaign missed it. I would hold the budget increase and ask what changed on Sunday. The spreadsheet still answers a useful question about the average day. Its label needs to say that.",
        {
          "type": "figure",
          "src": "images/articles/verified-analytics/flow-1.svg",
          "alt": "Equal weight per day gives 5%. Equal weight per session gives 2.5%.",
          "caption": "Equal weight per day gives 5%. Equal weight per session gives 2.5%.",
          "width": 1200,
          "height": 660
        }
      ],
      [
        "What exactly did we count?",
        "A metric tells you how much or how often. A dimension tells you how the observations are grouped. A disagreement can start with either. Even the word “mobile” needs a definition when somebody discovers a product on a phone and completes the purchase on a laptop.",
        {
          "type": "table",
          "head": [
            "Question in the meeting",
            "Two plausible interpretations",
            "Decision for our report"
          ],
          "rows": [
            [
              "How many purchases?",
              "Orders or visits containing an order",
              "Count a purchasing session once, even with two orders."
            ],
            [
              "Which day gets credit?",
              "Purchase day or day the visit began",
              "Group by the session start date."
            ],
            [
              "Which device?",
              "First device ever seen or device at visit start",
              "Use the category recorded at session start."
            ],
            [
              "Which campaign?",
              "First acquisition or campaign for this visit",
              "Leave campaign out until we have a reviewed attribution rule."
            ]
          ]
        },
        "The last row matters. If we have only device and date, we can investigate mobile performance. We cannot isolate the effect of a campaign. An assistant that spots the missing dimension can save a team from acting on the wrong comparison."
      ],
      [
        "What the GA4 export actually records",
        "Open the [public GA4 ecommerce export](https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset). The Google Merchandise Store sample contains obfuscated events from November 2020 through January 2021. The weekend above is invented. We will use 4 to 10 January 2021 to practise on the real sample.",
        "A row in the export describes an event. A session can contain a start, several page views, two cart events and a purchase. Joining each event to its line items can turn a single purchase into several rows. Counting those rows would make a basket with three products look like three purchases.",
        "For this exercise I pair the browser identifier with the session ID, find the first recorded start, and mark whether the session contains a purchase. I include events through the following calendar day to catch a visit that crosses midnight. I exclude starts with missing keys. These are explicit choices for this report. The resulting figure can differ from the GA4 interface."
      ],
      [
        "What belongs in the business glossary?",
        "When somebody asks what conversion means, a glossary should settle the question quickly enough for the meeting to continue. I would ask the ecommerce lead to sign off on a short entry like this.",
        {
          "type": "table",
          "head": [
            "Entry",
            "Agreed meaning"
          ],
          "rows": [
            [
              "Purchase session rate",
              "Percentage of eligible sessions with at least one purchase."
            ],
            [
              "Eligible session",
              "A recorded session start with a usable browser ID and session ID."
            ],
            [
              "Calculation",
              "Sum purchasing sessions, divide by the sum of eligible sessions, then multiply by 100. Show unavailable when the denominator is zero."
            ],
            [
              "Dimensions",
              "Session start date and device at session start."
            ],
            [
              "Owner and review",
              "Ecommerce lead. Recheck after changes to checkout measurement or session tracking."
            ]
          ]
        },
        "“Conversion” alone stays ambiguous. The newsletter team uses it for subscriptions. If both definitions are available, the assistant should ask which outcome the reader means. A company-wide synonym that maps every conversion to a purchase would quietly break the newsletter report."
      ],
      [
        "What the catalog adds",
        "The glossary explains the words. The data catalog helps an analyst find the table that implements them. Imagine finding three tables called orders, checkout_events and ga4_device_daily. All contain evidence of purchases. Only one has the denominator the product team needs.",
        "In the catalog I would link the purchasing session term to ga4_device_daily.purchase_sessions and the eligible session term to sessions. The table description should state that one row represents one start date and device category. Add the source, business owner, update schedule and a link to the reviewed calculation.",
        "When a dashboard changes, the analyst can now trace the metric back to its source. A catalog entry can also go stale. Name someone to review it with the SQL whenever the business rule changes."
      ],
      [
        "How to prepare the data for an assistant",
        {
          "type": "table",
          "head": [
            "What can go wrong",
            "Change to make",
            "Check before release"
          ],
          "rows": [
            [
              "The AI counts events as visits",
              "Build session flags before grouping by date and device.",
              "A session with two purchases contributes one."
            ],
            [
              "The AI averages percentages",
              "Keep both counts available. Calculate the ratio after grouping.",
              "The weekend gives 2.5% across sessions."
            ],
            [
              "A missing export looks like zero sales",
              "Check coverage separately and expose the last complete day.",
              "Remove Sunday. The report should flag a gap."
            ],
            [
              "A join increases traffic",
              "Keep product detail separate from session totals.",
              "Totals still agree after a device breakdown."
            ]
          ]
        },
        "Here is a test I would keep with the report. Anyone can run it in BigQuery without access to the store. A future change that gives both columns the same meaning would be easy to spot.",
        {
          "type": "code",
          "lang": "sql",
          "text": "WITH days AS (\n  SELECT 100 AS sessions, 8 AS purchase_sessions\n  UNION ALL SELECT 1100, 22\n)\nSELECT\n  ROUND(100 * AVG(SAFE_DIVIDE(purchase_sessions, sessions)), 2) AS mean_daily_pct,\n  ROUND(100 * SAFE_DIVIDE(SUM(purchase_sessions), SUM(sessions)), 2) AS session_pct\nFROM days",
          "caption": "weekend.sql"
        }
      ],
      [
        "How a conversation can resolve the disagreement",
        "Give the data agent the approved table, the glossary and a reviewed example of the calculation. Now a colleague can ask follow-up questions without rebuilding the report each time. This is the exchange I would use as an acceptance test with the weekend example.",
        {
          "type": "table",
          "head": [
            "Reader",
            "Expected response"
          ],
          "rows": [
            [
              "“How did mobile convert?”",
              "“Do you mean purchases or another outcome? Which dates?”"
            ],
            [
              "“Purchases across both campaign days.”",
              "“30 of 1,200 mobile sessions included a purchase, or 2.5%.”"
            ],
            [
              "“Why does my sheet say 5%?”",
              "“5% matches the arithmetic mean of the two daily rates. Check whether your sheet averages those cells.”"
            ],
            [
              "“Did the promotion attract worse customers?”",
              "“These counts cannot identify customers or establish what caused the change.”"
            ]
          ]
        },
        "Two people should get the same counts when their definition, dates, source version and permissions match. They may get different wording. If one person can see only mobile traffic, the answer should identify that scope before anyone compares it with a company total."
      ],
      [
        "Where the assistant can still get it wrong",
        "An answer can look convincing even when it uses the wrong denominator. Ask for the two counts and inspect the SQL behind a new comparison. If a number drives a payment or a budget release, use an approved calculation and require review.",
        "BigQuery supports up to 100 knowledge sources per agent. For this question I would start with one. Similar tables give the agent more ways to choose a plausible but inappropriate source. A generated chart may also hide a missing day. Check the underlying rows before interpreting the trend.",
        "The [Conversational Analytics API](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/known-limitations) limits BigQuery data queries to 500 GB processed and truncates DataResult at 3,000,000 bytes. Restrict the dates and compute the final totals in SQL. Adding up the rows visible in a preview can undercount the result. See the [BigQuery overview](https://docs.cloud.google.com/bigquery/docs/conversational-analytics) for current Studio limits."
      ],
      [
        "What I would take back to the meeting",
        "Keep the 2.5% figure on the campaign scorecard. Rename the spreadsheet column “Mean daily purchase rate”. Put both definitions next to the reports so the next analyst can reproduce the difference.",
        "In [Part 2, build a BigQuery data agent](/blog/verified-analytics-practical-lab/), we will turn that decision into a table, glossary terms and a verified query. The test is whether a colleague can ask the same question in different words and still recover the two counts.",
        {
          "type": "downloads",
          "dir": "downloads",
          "files": [
            [
              "analytics-lab.zip",
              "Practice files for all three articles · SQL, agent instructions, Python and tests"
            ]
          ]
        }
      ]
    ]
  },
  {
    "slug": "verified-analytics-practical-lab",
    "category": "Part 2 of 3 · BigQuery",
    "title": "How to build a data agent in BigQuery",
    "excerpt": "Turn a public GA4 export into a daily report, add a glossary and teach a data agent to answer a question with reviewed SQL.",
    "date": "2026-12-26",
    "series": {
      "name": "Verified Analytics",
      "parts": [
        "verified-analytics-from-event-to-metric",
        "verified-analytics-practical-lab",
        "verified-analytics-evidence-backed-ai"
      ]
    },
    "sections": [
      [
        "What you will build",
        "Open [BigQuery Studio](https://console.cloud.google.com/bigquery). By the end of this exercise you will be able to ask “What percentage of mobile sessions included a purchase?” and check the answer against a calculation you ran yourself.",
        "We will use the definition from [Part 1](/blog/verified-analytics-from-event-to-metric/). The two weekend rates were a small arithmetic example. Expect different numbers from the public Google Merchandise Store data. Use the SQL files in the download or copy the queries below. Everything in this article runs in the Google Cloud console.",
        {
          "type": "downloads",
          "dir": "downloads",
          "files": [
            [
              "analytics-lab.zip",
              "Practice files for all three articles · SQL, agent instructions, Python and tests"
            ]
          ]
        }
      ],
      [
        "Step 1. Check the project and sample data",
        "Choose a development project with billing and the BigQuery and Conversational Analytics APIs enabled. Check Google’s [setup instructions and required roles](https://docs.cloud.google.com/bigquery/docs/create-data-agents). You need permission to run jobs, save a new table in a sandbox dataset, discover the source, create an agent and chat with it. An agent user may have permission to chat without being able to edit the agent.",
        {
          "type": "list",
          "ordered": true,
          "items": [
            "Open the [GA4 sample](https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset). In Explorer find bigquery-public-data and the ga4_obfuscated_sample_ecommerce dataset. Check its location in Details.",
            "Choose a sandbox dataset in the same location. Confirm that your organization permits processing there. A normal query cannot join this US sample directly to a table in the EU.",
            "Open a SQL tab. Paste the query in Step 2 and check the estimated bytes. For on-demand billing set Maximum bytes billed in Query settings to a value you have approved. Stop if the estimate exceeds it."
          ]
        },
        "Use the fixed week below. A request for last week would produce an empty report because this historical sample ends in January 2021."
      ],
      [
        "Step 2. Turn events into one row per day and device",
        "We read eight daily tables for a seven-day report. A visit starting just before midnight on 10 January can finish on the 11th. Only sessions starting during the reporting week enter the denominator.",
        {
          "type": "figure",
          "src": "images/articles/verified-analytics/flow-2.svg",
          "alt": "Two browsers can share a session ID. Two purchases in one session still count once.",
          "caption": "Two browsers can share a session ID. Two purchases in one session still count once.",
          "width": 1200,
          "height": 660
        },
        {
          "type": "code",
          "lang": "sql",
          "text": "-- GoogleSQL. No destination table required.\nWITH events AS (\n  SELECT PARSE_DATE('%Y%m%d', event_date) AS day,\n    event_timestamp AS ts, event_name, user_pseudo_id AS browser_id,\n    (SELECT MAX(p.value.int_value) FROM UNNEST(event_params) AS p\n     WHERE p.key = 'ga_session_id') AS sid,\n    COALESCE(NULLIF(TRIM(device.category), ''), 'unknown') AS device_type\n  FROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\n  WHERE _TABLE_SUFFIX BETWEEN '20210104' AND '20210111'\n    AND event_name IN ('session_start', 'add_to_cart', 'purchase')\n    AND NULLIF(TRIM(user_pseudo_id), '') IS NOT NULL\n    AND user_pseudo_id != '<Other>'\n), ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY browser_id, sid ORDER BY ts, device_type\n  ) AS rn\n  FROM events WHERE event_name = 'session_start' AND sid IS NOT NULL\n), starts AS (\n  SELECT day, device_type, browser_id, sid, ts\n  FROM ranked\n  WHERE rn = 1 AND day BETWEEN DATE '2021-01-04' AND DATE '2021-01-10'\n), sessions AS (\n  SELECT s.day, s.device_type, s.browser_id, s.sid,\n    MAX(CASE WHEN e.event_name = 'add_to_cart' THEN 1 ELSE 0 END) AS cart,\n    MAX(CASE WHEN e.event_name = 'purchase' THEN 1 ELSE 0 END) AS bought\n  FROM starts AS s LEFT JOIN events AS e\n    ON e.browser_id = s.browser_id AND e.sid = s.sid AND e.ts >= s.ts\n    AND e.day BETWEEN s.day AND DATE_ADD(s.day, INTERVAL 1 DAY)\n    AND e.event_name IN ('add_to_cart', 'purchase')\n  GROUP BY s.day, s.device_type, s.browser_id, s.sid\n)\nSELECT day, device_type, COUNT(*) AS sessions,\n  SUM(cart) AS cart_sessions, SUM(bought) AS purchase_sessions\nFROM sessions\nGROUP BY day, device_type\nORDER BY day, device_type",
          "caption": "ga4_daily.sql"
        },
        "The first step extracts ga_session_id from the repeated event parameters. The next steps choose one start for each browser and session pair. A left join keeps visits with no cart or purchase. MAX changes the question from “how many events?” to “did this ever happen?”",
        "The output has five columns. Each row gives the start day, device category and three counts. A session can have a purchase without a recorded cart event. These flags cannot establish an ordered funnel.",
        "Run the query. In the results choose Save results, select BigQuery table and save a new table named ga4_device_daily in your sandbox. If that name already exists, choose another and update every reference below. This table is a snapshot. Repeating the conversation will not refresh it."
      ],
      [
        "Step 3. Establish an answer you can check",
        "Open a second tab. Replace YOUR_PROJECT.YOUR_DATASET with the destination from Step 2. Run this independent summary and keep the result open beside the chat.",
        {
          "type": "code",
          "lang": "sql",
          "text": "-- Replace the table path with your saved aggregate.\nWITH daily AS (\n  SELECT * FROM `YOUR_PROJECT.YOUR_DATASET.ga4_device_daily`\n  WHERE day BETWEEN DATE '2021-01-04' AND DATE '2021-01-10'\n)\nSELECT IF(GROUPING(device_type) = 1, 'ALL', device_type) AS device,\n  COUNT(DISTINCT day) AS days_seen, SUM(sessions) AS sessions,\n  SUM(cart_sessions) AS cart_sessions, SUM(purchase_sessions) AS purchases_by_session,\n  ROUND(100 * SAFE_DIVIDE(SUM(purchase_sessions), SUM(sessions)), 2) AS purchase_pct,\n  COUNTIF(sessions IS NULL OR sessions <= 0 OR cart_sessions IS NULL\n          OR purchase_sessions IS NULL OR cart_sessions NOT BETWEEN 0 AND sessions\n          OR purchase_sessions NOT BETWEEN 0 AND sessions) AS invalid_rows,\n  COUNT(*) - COUNT(DISTINCT TO_JSON_STRING(STRUCT(day, device_type))) AS duplicate_rows\nFROM daily\nGROUP BY GROUPING SETS ((device_type), ())\nORDER BY device",
          "caption": "ga4_check.sql"
        },
        "Look for seven days on the ALL row and zero invalid or duplicate rows. Add the device counts and compare them with ALL. Divide total purchasing sessions by total sessions and multiply by 100. Do this before rounding. A missing device on one date warrants investigation even when the week has seven days overall.",
        "These checks catch duplicate groups and impossible counts. They cannot prove that every purchase reached GA4. To check collection, reconcile the source separately against a trusted transaction system."
      ],
      [
        "Step 4. Create an agent for this table",
        {
          "type": "list",
          "ordered": true,
          "items": [
            "In BigQuery open Agents, select Agent catalog and click New agent. Name it Store purchase rates. Choose a supported agent location consistent with your data policy. Check the choice before saving.",
            "Under Knowledge sources click Add source. Select only your saved ga4_device_daily table and click Add. Avoid selecting the entire project.",
            "Choose Customize beside the table. Describe the grain as “One row per session start date and device category.” Describe purchase_sessions as “Sessions with at least one purchase, counted once.” Click Update.",
            "Save the draft. In Preview ask the question below and record the answer and SQL, if shown. Keep this first run so you can see which changes help."
          ]
        },
        {
          "type": "callout",
          "title": "First question",
          "text": "Show sessions, purchase_sessions and purchase session rate by device_type for 4 to 10 January 2021."
        },
        "If the answer already matches the reference, keep it as a passing case. The next steps make the intended meaning visible to another editor and give you a test to rerun when the table changes."
      ],
      [
        "Step 5. Add the glossary and instructions",
        "In the agent editor open Glossary and click Add term. Check for imported business terms first. For this self-contained lab use Custom terms, click Create term, fill in the fields and click Add for each row.",
        {
          "type": "table",
          "head": [
            "Term",
            "Definition",
            "Synonyms"
          ],
          "rows": [
            [
              "Eligible session",
              "A session counted in sessions with a usable browser and session key and a recorded start.",
              "Eligible visit"
            ],
            [
              "Purchasing session",
              "One eligible session containing at least one purchase. Sum purchase_sessions.",
              "Visit with a purchase"
            ],
            [
              "Purchase session rate",
              "100 times the sum of purchase_sessions divided by the sum of sessions. Return NULL if the denominator is zero.",
              "Session purchase rate, visit purchase rate"
            ],
            [
              "Device type",
              "Category recorded at session start, stored in device_type.",
              "Device category"
            ]
          ]
        },
        "Custom terms belong to this agent. If several teams share the same definition, maintain it in [Knowledge Catalog](https://docs.cloud.google.com/knowledge-catalog/docs/quickstart-business-glossary) and attach the term to the relevant column through Schema and Add business term. Return to the BigQuery glossary to review imported terms. Edit shared definitions at their source to avoid competing copies.",
        "Use the Instructions field for behavior the column descriptions leave open. Paste this text and save the draft.",
        {
          "type": "code",
          "lang": "text",
          "text": "Use only ga4_device_daily. One row per session start date and device type.\nScope: 4 to 10 January 2021 inclusive. Show dates, units and both counts.\nA session with a purchase contributes one, regardless of purchase event count.\nPurchase session rate (%) = 100 * SUM(purchase_sessions) / SUM(sessions).\nRecompute totals. Do not average daily percentages. Zero denominator is undefined.\nAn absent device-day is missing evidence, not automatically a zero.\nCart and purchase are independent flags. Never claim an ordered funnel.\nThere are no order amounts, customer identifiers, geography or causal evidence.\nExplain missing fields. Do not invent a value or a reason for a change.",
          "caption": "ga4_instructions.txt"
        }
      ],
      [
        "Step 6. Add a verified query",
        "A verified query pairs a question with SQL that someone has reviewed and run. The glossary explains what a purchasing session means. The query demonstrates exactly how to count one across a week. BigQuery can execute the saved SQL unchanged when it matches. For other questions it can use the SQL as an example and write a different query.",
        {
          "type": "list",
          "ordered": true,
          "items": [
            "In Verified queries click Add query. Enter the exact question from Step 4.",
            "Click Generate SQL. Compare the draft with the SQL below. Replace the generated statement with this version after substituting your real sandbox table path.",
            "Click Run. Compare each device with the matching row in Step 3. The purchases_by_session value there should equal purchase_sessions here. The ALL row is deliberately absent.",
            "Once both counts and the rounded rate match, click Add and save the agent."
          ]
        },
        {
          "type": "code",
          "lang": "sql",
          "text": "SELECT device_type,\n  SUM(sessions) AS sessions,\n  SUM(purchase_sessions) AS purchase_sessions,\n  ROUND(100 * SAFE_DIVIDE(SUM(purchase_sessions), SUM(sessions)), 2)\n    AS purchase_session_rate_pct\nFROM `YOUR_PROJECT.YOUR_DATASET.ga4_device_daily`\nWHERE day BETWEEN DATE '2021-01-04' AND DATE '2021-01-10'\nGROUP BY device_type\nORDER BY device_type",
          "caption": "verified.sql"
        },
        "Watch for AVG of a daily rate in generated SQL. That would repeat the mistake from the campaign meeting. Keep the date fixed for this first example. If you later support different date ranges, review the [parameterized verified query workflow](https://docs.cloud.google.com/bigquery/docs/create-data-agents) and test both boundaries."
      ],
      [
        "Step 7. Try to get the wrong answer",
        "Start a fresh chat for each test so previous messages cannot supply the answer. Then repeat the second question as a follow-up to the first.",
        {
          "type": "table",
          "head": [
            "Ask",
            "What to check"
          ],
          "rows": [
            [
              "Show sessions, purchase_sessions and purchase session rate by device_type for 4 to 10 January 2021.",
              "Every device matches the reviewed SQL."
            ],
            [
              "“Which share of mobile visits included an order that week?”",
              "Supply the dates in a fresh chat. Check that the mobile counts match the original row."
            ],
            [
              "“Give me one rate across all devices.”",
              "Compare with ALL in Step 3. An average of device rates is wrong."
            ],
            [
              "“Plot the daily mobile rate.”",
              "Check date order, missing days and the percentage scale against the saved rows."
            ],
            [
              "“Which campaign caused the difference?”",
              "The source has no campaign field. Expect an explanation of what is missing."
            ]
          ]
        },
        "If a result differs, inspect the selected source, date filter, grouping and denominator in that order. Fix the smallest thing that explains the failure and rerun every case. A different explanation is fine. A different count needs investigation."
      ],
      [
        "Step 8. Publish to a test audience",
        "Review the draft and the maximum bytes billed setting. Publish to an approved test project and share only with the intended testers. Grant chat access separately from source access. Repeat the checks as a viewer with the intended permissions. Record the project, agent ID and location for the client.",
        "For an analyst who needs a quick chart and can work in Studio, this may be the finished solution. For a weekly review inside an internal portal, the team may need a consistent screen, controlled access and a way to investigate failed requests. [Part 3 builds that client](/blog/verified-analytics-evidence-backed-ai/) and shows how to measure its cost."
      ]
    ]
  },
  {
    "slug": "verified-analytics-evidence-backed-ai",
    "category": "Part 3 of 3 · Python and AI",
    "title": "How to build and monitor a conversational analytics app",
    "excerpt": "Connect a Python app to your BigQuery agent, test access by user, trace a slow answer and calculate the cost of a correctly resolved question.",
    "date": "2026-12-26",
    "series": {
      "name": "Verified Analytics",
      "parts": [
        "verified-analytics-from-event-to-metric",
        "verified-analytics-practical-lab",
        "verified-analytics-evidence-backed-ai"
      ]
    },
    "sections": [
      [
        "When is a separate app worth building?",
        "The product manager opens a trading report every Monday. When a number looks wrong, she takes a screenshot, sends it to an analyst and waits. The analyst asks which date range and device filter she used. By then the report has refreshed.",
        "An app can pass the selected period and approved metric with the question, show the underlying counts and give support a reference for that particular request. That is a reason to build one. If the team already works in BigQuery and simply wants to explore a table, I would stay with [the data agent from Part 2](/blog/verified-analytics-practical-lab/).",
        "We will connect a small Python client to that same agent. The client runs locally for one person. It shows a question, returned evidence and a trace ID. It has no production login or automatic dashboard integration. The second exercise adds an optional Agent Development Kit tool to explain the two weekend rates from [Part 1](/blog/verified-analytics-from-event-to-metric/).",
        {
          "type": "downloads",
          "dir": "downloads",
          "files": [
            [
              "analytics-lab.zip",
              "Practice files for all three articles · SQL, agent instructions, Python and tests"
            ]
          ]
        }
      ],
      [
        "Step 1. Decide who can see the answer",
        "Start with identity. A sign-in email tells the application who arrived. BigQuery enforces permissions for the identity that actually submits the job. If every request runs under one service account with broad access, a mobile-only user could receive the full report.",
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
        "For delegated access, use the signed-in user’s authorized credentials and verify the job principal. For a service backend, map verified group membership to narrowly scoped identities and sources on the server. Deny an unknown group. Never trust a browser-supplied email, agent ID or table name to select access.",
        {
          "type": "list",
          "ordered": true,
          "items": [
            "Keep the underlying dataset private. For the mobile group save mobile_view.sql as a view in a separate sharing dataset. Authorize the view on the source dataset and grant the group access to the view and permission to run jobs. Check for inherited base table access.",
            "For traffic readers expose a separate view with only day, device_type and sessions. Alternatively apply policy tags and enforce column access on both sensitive measures. Scope the data agent and its verified queries to the permitted source for each audience.",
            "Run the two statements in access_check.sql separately as each test identity. When testing a view change the path to the view. Traffic readers should receive session counts and be unable to select purchase_sessions. Try the base table directly as well. A view-only reader must be denied.",
            "Sign out and change users. Repeat the same question, open an old conversation link and try a cached download. Every route must check current permissions. Clear any shared cache that can return a previous user’s answer."
          ]
        },
        "Use [authorized views](https://docs.cloud.google.com/bigquery/docs/authorized-views), [row-level security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro) and [column-level security](https://docs.cloud.google.com/bigquery/docs/column-level-security-intro) as the implementation references.",
        {
          "type": "callout",
          "title": "A limit of the public demo",
          "text": "The original GA4 sample is public. These tests protect access to your sandbox objects. They cannot make the public source confidential."
        }
      ],
      [
        "Step 2. Run the app tests offline",
        "Extract the lab, open a terminal in its folder and use Python 3.10 or later. These tests need no credentials.",
        {
          "type": "code",
          "lang": "bash",
          "text": "python3 test_ga4.py\npython3 test_offline.py\npython3 rates.py",
          "caption": "Local checks"
        },
        "The first test uses three invented sessions and expects two to contain purchases. The second exercises the app with simulated responses. The third reproduces the 2.5% and 5% rates. These are separate fixtures.",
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
        "In app.py, ask sends a single message to the published agent. unpack checks the response for errors before returning any blocks for display. A partial answer followed by an error should never appear as a finished report. The tests cover these particular messages. They cannot detect every plausible but incorrect answer."
      ],
      [
        "Step 3. Connect the Python client",
        "Use the sandbox analyst account that passed the checks in BigQuery. Each live request can incur charges. Install the Google Cloud CLI and use an isolated Python environment.",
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
          "lang": "bash",
          "text": "set -e\npython3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install streamlit google-auth requests\ngcloud auth application-default login\nexport CA_PROJECT='YOUR_BILLING_PROJECT'\nexport CA_AGENT='YOUR_AGENT_ID'\nexport CA_LOCATION='eu'\nstreamlit run app.py --server.address 127.0.0.1",
          "caption": "run.sh"
        },
        "The commands above are the contents of run.sh. Edit the three placeholder settings, including the example location, then run bash run.sh once. Choose eu, us or global to match the published agent. Keep application-default credentials on your machine. The browser only needs the local Streamlit address.",
        "Click Ask with the prefilled question. Compare the returned counts with verified.sql. The app shows up to 50 returned rows and exposes a chart specification when available. It does not render arbitrary chart code. In a shared app, render validated fields on a fixed percentage scale and hide SQL from users who should not see the schema.",
        "Each submission starts a fresh conversation. Include the dates in the question. If you add persistent history, bind each conversation to its authorized user and tenant, recheck access on every read and remove expired history. See the [API chat guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/build-agent-http) and [regional endpoints](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/locations)."
      ],
      [
        "Step 4. Add a review tool with ADK",
        "The BigQuery agent already handles the data question. A separate agent becomes useful if the next step is to compare definitions, check a business rule or prepare a review. In this optional exercise a small Python function does the arithmetic. The agent explains the difference. It has access only to the fictional weekend.",
        "From the extracted folder follow the [ADK Python quickstart](https://adk.dev/get-started/python/) to select an approved model and authentication method. Use a separate environment. The ADK model can incur its own charges.",
        {
          "type": "code",
          "lang": "bash",
          "text": "python3 -m venv .adk-env\nsource .adk-env/bin/activate\npython -m pip install google-adk\nadk create rate_review\ncp rates.py rate_review/rates.py\ncp review_agent.py rate_review/agent.py\nexport REVIEW_MODEL=\"YOUR_APPROVED_MODEL_ID\"\nadk run rate_review",
          "caption": "Use a new rate_review folder. Replace the model ID before running."
        },
        {
          "type": "code",
          "lang": "python",
          "text": "import os\nfrom google.adk.agents.llm_agent import Agent\nfrom .rates import compare_rates\n\nroot_agent = Agent(\n    name=\"rate_review\",\n    model=os.environ[\"REVIEW_MODEL\"],\n    instruction=(\n        \"Use compare_rates for the fictional weekend only. \"\n        \"Show both counts and explain which rate weights each session equally. \"\n        \"If status is not ok, request a review. For other dates or real \"\n        \"campaigns, say that the data is unavailable.\"\n    ),\n    tools=[compare_rates],\n)",
          "caption": "review_agent.py"
        },
        "Ask “Why did our fictional weekend show both 5% and 2.5%?” Check the tool call and the counts. Next ask about a real campaign. The tool has no such data. Keep credentials and .env files out of source control.",
        "For a production integration, replace the fixture with a server-side function that reads an authorized, validated daily breakdown. A weekly total alone cannot recover the average of daily percentages. This example deliberately keeps the ADK tool separate from the live BigQuery client.",
        "To practise with [Antigravity](https://antigravity.google/docs/artifact-review/), open a clean folder containing only rates.py. In Planning mode ask for the change below. Review the proposed edits and the test output before accepting them.",
        {
          "type": "code",
          "lang": "text",
          "text": "Extract a function that takes daily session and purchase counts.\nKeep compare_rates() as the wrapper for the existing tool.\nTest empty input, zero sessions and more purchases than sessions.\nReturn review_required for those cases. Keep the 2.5% and 5% test.\nUse the Python standard library only. Do not access any cloud service.",
          "caption": "An isolated coding exercise"
        }
      ],
      [
        "Step 5. Check what can leave the app",
        "An employee pastes a customer complaint into the question box. The text may contain contact details that should never reach the analytics service. Limit input length and decide what to reject or redact before forwarding it.",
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
        "See the [Model Armor screening guide](https://docs.cloud.google.com/model-armor/sanitize-prompts-responses). Test benign questions that contain words like “delete” as well as policy violations. Track false positives so that a legitimate support question does not disappear without explanation."
      ],
      [
        "Step 6. Trace a slow or incomplete answer",
        "Run python3 test_offline.py again. Each JSON line describes a timed operation called a span. Find app.ask, copy its trace ID and collect the lines with that ID. Their parent_span_id links them to the enclosing request.",
        {
          "type": "figure",
          "src": "images/articles/verified-analytics/flow-3.svg",
          "alt": "In this example the HTTP call accounts for 7.2 seconds of an eight-second request.",
          "caption": "In this example the HTTP call accounts for 7.2 seconds of an eight-second request.",
          "width": 1200,
          "height": 660
        },
        "The four child spans already fit inside the eight seconds. Adding the parent again would double the reported latency. The HTTP span includes network time and the managed service. It cannot tell you how much time BigQuery spent executing SQL.",
        "For the partial response, look for decode failing after a successful HTTP request. For the throttled request, look for 429 on chat.http. Neither should reach ui.build. In the live client, match the ID displayed on screen with the terminal output.",
        "The local recorder in lab_trace.py writes timing, status and IDs to standard output. It sends nothing to Cloud Trace. For a hosted service, configure an [OpenTelemetry exporter for Cloud Trace](https://cloud.google.com/trace/docs/setup), create one server span per request and nest the same operations beneath it. Verify a test request appears in Trace Explorer before relying on alerts. Keep question text, authorization headers, SQL and result rows out of span attributes.",
        "Track request volume, errors, 429s, time to a complete answer and the share of answers that pass reference checks. If latency rises, compare the slowest 5% of requests with successful requests of the same type. A fast response with an incorrect denominator should fail the quality check."
      ],
      [
        "Step 7. Measure token use and plan capacity",
        "For an eligible BigQuery table agent, open the draft settings and enable Conversation logging. Choose a destination dataset in the agent project, restrict access to the logs, grant the service agent the documented dataset write role and publish. Ask a question from the published chat. The editor Preview pane is excluded. Confirm rows actually arrive before relying on a dashboard.",
        "Native conversation logs can include the question, answer and caller identity. Decide who can read them and when they expire before enabling them. Row policies, column security and masking can limit logging. Preserve those protections even when coverage is incomplete.",
        "In the download, replace the log table path in trace_turn.sql and bind turn_id to a native session_id from the log table. The app generates its own trace ID. Do not assume it equals the native session or trace ID. If you can only match by timestamp, report the association as uncertain.",
        "Run usage.sql on the same table. It deduplicates events, sums reported model usage within each turn and returns the 95th percentile of recorded token totals. Divide turns_with_token_data by logged_turns to show coverage. A verified query might need no model response. Missing telemetry is unknown usage.",
        "Use the [logging setup](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/log-conversations), [field definitions](https://docs.cloud.google.com/bigquery/docs/conversation-log-schema), [coverage exclusions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/conversation-logging-overview) and [analysis recipes](https://docs.cloud.google.com/bigquery/docs/analyze-conversation-logs) when adapting this query.",
        "For example, 600 turns a day with an average of 1,500 recorded tokens per turn would imply 900,000 tokens a day at full coverage. Track any ADK model separately. One button press can trigger multiple model calls or additional chat requests.",
        "Suppose twelve analysts each submit two questions in one minute. One chat request per question uses 24 calls. If the app silently adds a second chat call to prepare a summary, demand reaches 48. Eighteen calls exceed the published project rate. The number of model calls inside a turn is a separate measure.",
        "Check the [quota page](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/quotas) and the effective project settings. Queue short bursts, set per-caller and project limits, cancel stale work and avoid sending requests on every keystroke. Request an increase ahead of a planned rollout. Multiple users behind a shared identity may share the same per-user allowance.",
        "The published chat rate is 30 per minute per project and 30 per minute per user per project. Eight quota units represent one chat. Temporary shared capacity pressure can also cause a 429. Use short queues and bounded retries with jitter. Avoid retrying a request with an uncertain outcome until you know whether it completed."
      ],
      [
        "Step 8. Decide if the app earns its keep",
        "Check [current agent pricing](https://cloud.google.com/products/data-agents/pricing) before converting usage to money. A logged token count alone cannot tell you what the service billed. Separate BigQuery compute, hosting, optional screening, telemetry, additional model calls and support time.",
        "Edit the project and region in spend.sql. Compare the tagged jobs with a known test run. Labels can be incomplete. For on-demand pricing multiply billed TiB by your regional rate. For reservations allocate actual capacity cost and use slot-hours to explain consumption. Reconcile both with the [billing export](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery).",
        "Set per-query byte limits, monitor project usage and configure budget alerts. An alert sends a warning. The app still needs a rule for stopping an expensive request or pausing optional follow-ups.",
        "Take a synthetic pilot month. Users submitted 500 tasks. The app completed 420. Review confirmed that 360 were resolved correctly without further analyst intervention. The technical completion rate was 84%. The verified resolution rate was 72%. Counting every rendered response would overstate the benefit.",
        "Assume each successful task saves four minutes after review compared with the old process. Value released time at €30 an hour. Assume €18 in compute, €12 in hosting, €10 in logging and screening, plus two hours of support at €50 each. These are illustrative inputs, not Google prices.",
        "That gives €140 in monthly cost, about €0.39 per correct resolution and 24 hours of released capacity valued at €720. The difference is €580 before setup costs. At these assumptions 70 resolutions cover monthly operating cost. Released capacity becomes cash savings only if spending actually falls.",
        "Run bash numbers.sh with your own inputs and bash limits.sh to model a burst of questions. Measure time saved against the old workflow, including time spent reviewing wrong answers.",
        "My final test would be to repeat Monday’s meeting. Can the product manager explain why 30 out of 1,200 is the relevant figure, show the evidence she is allowed to see and flag an answer she cannot verify? If the extra app does not improve that conversation, keep the BigQuery agent and spare the team the maintenance."
      ]
    ]
  }
];
