const series = {
  "name": "Verified Analytics · Conversational analytics in four parts",
  "parts": [
    "verified-analytics-from-event-to-metric",
    "verified-analytics-practical-lab",
    "verified-analytics-evidence-backed-ai",
    "verified-analytics-ga4-lab"
  ]
};

export const verifiedAnalyticsPosts = [
{
  series,
  "slug": "verified-analytics-from-event-to-metric",
  "category": "Analytics strategy",
  "title": "Verified Analytics 1/4 — When conversational analytics helps",
  "excerpt": "The dashboard shows a drop. The next question depends on what you discover. Here is how to decide whether chat, a report or an analyst should handle it.",
  "date": "2026-12-25",
  "sections": [
    [
      "The question after the dashboard",
      "It is Monday morning. The sales dashboard shows €1,500 less in net sales. Traffic looks steady. Someone asks whether to cut the search budget. I would like to know which channel lost sales before anybody touches a campaign.",
      "If the dashboard already has that breakdown, I click it. If it does not, I have a choice. I can open a query editor, wait for an analyst or ask a question against the same reporting data. The interesting part comes after the first answer. If search grew, the next question changes.",
      "Conversational analytics lets a person ask a data question in ordinary language, inspect the result and continue with a narrower question. With BigQuery, a data agent can use descriptions, business rules and examples to turn a request into SQL, run it and return a table, chart or explanation. Each step creates an opportunity to check the work.",
      {
        "type": "callout",
        "title": "What verified means here",
        "text": "I reserve that word for an answer whose definition, data coverage and arithmetic I can check. This series uses synthetic numbers. A generated answer starts as a candidate, even when it comes with an attractive chart."
      }
    ],
    [
      "Three questions that changed the decision",
      "Start with a specific comparison. “Compare net sales in euros on 1 and 2 December 2026. Show gross sales, refunds and orders alongside the total.” Asking for the components makes the answer easier to challenge.",
      {
        "type": "table",
        "head": [
          "Day",
          "Sessions",
          "Orders",
          "Gross",
          "Refunds",
          "Net"
        ],
        "rows": [
          [
            "1 Dec",
            "1,500",
            "100",
            "€10,000",
            "€300",
            "€9,700"
          ],
          [
            "2 Dec",
            "1,500",
            "90",
            "€9,000",
            "€800",
            "€8,200"
          ]
        ]
      },
      "Next ask, “Split the change by channel. Show the difference in euros and keep the sign.” Search grew by €1,000. Email fell by €2,500. Together they explain the €1,500 decline. Ranking channels by their current revenue would have answered a different question.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/ca-1.svg",
        "alt": "Search contributed plus €1,000 and email minus €2,500. The combined change was minus €1,500.",
        "caption": "Net sales changed in opposite directions. A single total hides both movements.",
        "width": 1200,
        "height": 660
      },
      "Then ask, “For email, separate the change in gross sales from the change in refunds.” Gross sales fell €2,000 and refunds increased €500. I would check email delivery and the refund ledger before changing search spend. The analysis tells us where to look. It cannot tell us why either change happened."
    ],
    [
      "Where a follow-up is worth the effort",
      {
        "type": "table",
        "head": [
          "Team",
          "First question",
          "The follow-up that matters"
        ],
        "rows": [
          [
            "Marketing",
            "Which paid channel became more expensive?",
            "Did cost per order change within each country, or did the country mix shift?"
          ],
          [
            "Product",
            "Where did checkout completion fall?",
            "Compare devices within each release. Did the eligible audience change?"
          ],
          [
            "Hotel operations",
            "Which stay dates lost booked nights?",
            "Separate cancellations from fewer new bookings. Keep booking date and stay date distinct."
          ],
          [
            "Customer support",
            "Which queue missed its service target?",
            "Show the 90th percentile and ticket volume. Separate new cases from reopened ones."
          ],
          [
            "Finance",
            "Why is the forecast different?",
            "Reconcile price, quantity and currency effects against the approved forecast version."
          ],
          [
            "Data engineering",
            "Which workload increased BigQuery spend?",
            "Split by project and job type. Did billed bytes grow faster than query count?"
          ]
        ]
      },
      "The most useful cases share a pattern. A person already knows the decision they face. The data exists, the definitions are stable and the next breakdown depends on the last result. A team can work through those branches in a meeting without asking someone to build a new dashboard tab for every possibility.",
      "The bottleneck may be upstream. A hotel cannot reconstruct last Monday’s booking position from a table that overwrites reservations every night. A support team cannot measure waiting time from the final ticket status alone. Those are requests for better history. I would fix collection first."
    ],
    [
      "Choose the shortest route to a trustworthy answer",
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
      "When a question repeats every week, I add the answer to the dashboard. When a question changes every five minutes, a conversation earns its place. When a decision moves money, I want the underlying calculation available for review. A team can use all three approaches on the same dataset."
    ],
    [
      "The work behind a useful answer",
      "Consider the word “revenue”. A salesperson may mean signed contracts. An accountant may mean recognized revenue. A marketing manager may mean purchase events after refunds. Giving an agent access to all three tables makes the ambiguity more expensive.",
      "For our example I define net sales as gross sales posted that day less refunds posted that day, all in euros. A refund may refer to a sale from an earlier month. This definition measures daily movement. To measure product quality by purchase cohort, I would link refunds back to the original orders.",
      {
        "type": "list",
        "items": [
          "Write down what one row represents. In our example it is one reporting day and one mutually exclusive channel.",
          "Name the reporting time zone, currency, cutoff and owner. State how corrections and missing days are handled.",
          "Choose the correct calculation for totals. Sum euros, recompute ratios and deduplicate people at the requested grain.",
          "Document unavailable dimensions. If the table has no country column, the right response is to explain that gap."
        ]
      },
      "This is where a good analytics team saves the most time. Every agreed definition improves the dashboard, the SQL review and the next conversation. The model cannot settle a disagreement between departments."
    ],
    [
      "A convincing answer can still be wrong",
      "On the first day, search produced 50 orders from 1,000 sessions. Email produced 50 from 500. The channel rates were 5 and 10 orders per hundred sessions. Averaging the two gives 7.5. The business saw 100 orders from 1,500 sessions, or 6.67 per hundred.",
      "On the second day, search produced 60 orders from 1,200 sessions and email produced 30 from 300. Both channel rates held steady. Across the business the rate fell to 6 because more sessions came from the lower-rate channel. An assistant that says “both channels got worse” has invented a diagnosis.",
      "Ask for the numerator and denominator by channel, then recompute the total. I deliberately call this orders per hundred sessions. Without session-level data I cannot tell how many sessions contained at least one order. A repeat buyer could place two orders in one visit.",
      {
        "type": "callout",
        "title": "A useful challenge",
        "text": "Ask “Which part of your answer is directly measured, which part is calculated and which part would need more evidence?” Then check the result against the underlying rows. A model reviewing its own wording is only a starting point."
      }
    ],
    [
      "What belongs beside the chart",
      "When I share a chart, I include the date range, units, definition, last complete date and a way to inspect the supporting table. If the source is provisional, the chart should say so before somebody exports it into a presentation.",
      "In a chat interface, I want a second question to preserve the earlier scope visibly. “Now show mobile” could mean mobile within email, or mobile across all channels. Repeat the active filters above the next result. When the intended scope is unclear, ask the person to choose.",
      "This also helps with accessibility. A plain sentence and a small table let someone verify the key conclusion without reading colours, hovering over a point or relying on a generated caption."
    ],
    [
      "How I would run a pilot",
      "Take twenty real requests from the analyst queue. Include routine lookups, follow-up questions, ambiguous metrics, missing data and requests the user must be denied. Record the expected answer or the correct reason to stop before testing.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Measure the current workflow. Separate waiting time from analyst effort and include review time.",
          "Let comparable users solve matched tasks through the existing route and through chat. Alternate the order so practice does not always favour the second method.",
          "Have a reviewer check figures, filters, permissions and the decision taken. Count corrections and escalations as work.",
          "Promote repeated successes into shared queries. Fix unclear definitions before tweaking instructions. Stop the rollout if access boundaries fail."
        ]
      },
      "My primary measure would be the cost of a correctly resolved task. A conversation that took five turns and one that took one turn may solve the same business problem. Counting messages would reward the slower experience."
    ],
    [
      "Try the same investigation yourself",
      "In [Part 2](/blog/verified-analytics-practical-lab/) you can paste four rows into BigQuery Studio, request the channel breakdown and inspect the SQL behind it. In [Part 3](/blog/verified-analytics-evidence-backed-ai/) we put the data agent in an app and measure usage, cost and value.",
      "Google’s [BigQuery overview](https://docs.cloud.google.com/bigquery/docs/conversational-analytics) explains what is available in the console. The [API overview](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview) describes the parts you can bring into your own product. Start with the console unless there is a specific workflow that needs a different interface.",
      "Try [the GA4 practice lab](/blog/verified-analytics-ga4-lab/) to check a data agent against Google’s public ecommerce export."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-practical-lab",
  "category": "BigQuery Studio",
  "title": "Verified Analytics 2/4 — Explore your data in BigQuery Studio",
  "excerpt": "Run a small sales investigation, inspect the generated SQL, test a chart and turn a useful conversation into a shared data agent. See exactly where the limits apply.",
  "date": "2026-12-25",
  "sections": [
    [
      "Start inside BigQuery",
      "The quickest way to decide whether conversational analytics is useful is to ask a question whose answer you already know. In [Part 1](/blog/verified-analytics-from-event-to-metric/) we found a €1,500 decline. This time we will test whether BigQuery can reproduce it, explain a change in traffic mix and recognize a missing field.",
      "I like starting in Studio because I can move between a question, a chart, the underlying rows and the query editor in one place. I can try the conversation before building sign-in, a chat window or a history service. A saved agent becomes useful once other people need the same vocabulary and verified queries.",
      "Use a development project with billing and the BigQuery, Gemini for Google Cloud and Conversational Analytics APIs enabled. Check the [API setup](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/enable-the-api) and [Studio role requirements](https://docs.cloud.google.com/bigquery/docs/create-conversations). Direct chat uses the Stateless Chat User role. Running jobs requires BigQuery Job User on the execution project and access to any source objects. Creating or publishing an agent needs additional permissions.",
      {
        "type": "callout",
        "title": "Cost and scope",
        "text": "The first SQL statement reads only literal values and creates no permanent table. Conversations can run additional queries. Check the billing project, location and spending controls before connecting production data."
      }
    ],
    [
      "Four rows you can check by hand",
      "Open [BigQuery Studio](https://console.cloud.google.com/bigquery). Start a SQL query and run this GoogleSQL statement. Each row represents one date and one channel. Refunds are positive amounts to subtract.",
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "Python app, offline tests, SQL and cost exercises"
          ]
        ]
      },
      {
        "type": "code",
        "lang": "sql",
        "text": "WITH daily AS (\n  SELECT DATE '2026-12-01' AS day, 'Search' AS channel,\n         1000 AS sessions, 50 AS orders, 5000 AS gross_eur, 200 AS refunds_eur\n  UNION ALL SELECT DATE '2026-12-01', 'Email', 500, 50, 5000, 100\n  UNION ALL SELECT DATE '2026-12-02', 'Search', 1200, 60, 6000, 200\n  UNION ALL SELECT DATE '2026-12-02', 'Email', 300, 30, 3000, 600\n)\nSELECT *, gross_eur - refunds_eur AS net_eur\nFROM daily\nORDER BY day, channel",
        "caption": "Synthetic data. Expect four rows and €17,900 in net sales across both days."
      },
      "In Results, select Chat. The conversation uses the temporary result, which normally lasts around 24 hours. Save the SQL if you want to reproduce the exercise later. If Chat is unavailable, check the project, feature access and roles before changing your query.",
      "Try Fast mode first. Thinking mode is useful for a more involved comparison. Neither mode guarantees a correct calculation. Open “How was this calculated?” to see the generated query and its result. You can open the query in the editor and test a change yourself. See the [console walkthrough](https://docs.cloud.google.com/bigquery/docs/create-conversations)."
    ],
    [
      "Ask these questions in order",
      {
        "type": "table",
        "head": [
          "Ask",
          "What I would check"
        ],
        "rows": [
          [
            "“Show total net_eur by day. Display both dates and the absolute change.”",
            "€9,700, then €8,200. The signed change is −€1,500, about −15.46%."
          ],
          [
            "“Which channel contributed most to the decline? Show each channel’s signed change.”",
            "Email −€2,500 and Search +€1,000. The sum must reconcile."
          ],
          [
            "“Show orders per 100 sessions for each channel and the daily total.”",
            "Search 5 and Email 10 on both days. Overall 6.67 then 6.00. Inspect the division."
          ],
          [
            "“Draw a grouped bar chart of net_eur by channel for the two dates.”",
            "Email €4,900 then €2,400. Search €4,800 then €5,800. Both dates need the same scale."
          ],
          [
            "“Which country caused the email decline?”",
            "There is no country field or causal evidence. A country ranking would be fabricated."
          ]
        ]
      },
      "Open the SQL for question three. I look for 100 multiplied by the sum of orders divided by the sum of sessions. An average of per-row rates fails this test. If the result shows 7.5 on both days, you have a reproducible failure to fix.",
      "Try “show conversion instead”. A good assistant should ask what counts as a conversion or explain which definition it is applying. The data cannot supply a distinct count of purchasing sessions. That missing field is a useful test of the agent’s limits."
    ],
    [
      "What the charts can show",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/ca-2.svg",
        "alt": "Grouped bars of daily net sales. Search rises from €4,800 to €5,800. Email falls from €4,900 to €2,400.",
        "caption": "Reference chart for the exercise. The generated design may differ. Check the four values, labels and scale.",
        "width": 1200,
        "height": 660
      },
      {
        "type": "table",
        "head": [
          "Question",
          "Useful visual",
          "Common mistake"
        ],
        "rows": [
          [
            "How did a metric move over time?",
            "Line or area",
            "Drawing a line across missing dates suggests continuous coverage."
          ],
          [
            "Which category changed most?",
            "Bar",
            "Mixing absolute and percentage changes changes the ranking."
          ],
          [
            "Where are the peaks?",
            "Heatmap or geoshape",
            "Missing geographic keys can hide observations."
          ],
          [
            "Do two measures move together?",
            "Scatter",
            "A visible relationship does not establish a cause."
          ],
          [
            "How is a positive total divided?",
            "Pie with a few categories",
            "Signed contributions, such as our channel changes, do not form a pie."
          ]
        ]
      },
      "Google documents area, bar, geoshape, heatmap, line, pie and scatter charts. Tooltip behaviour is only partially supported. A request for a Sankey diagram, a waterfall with a particular layout or a linked set of cross-filtering panels goes beyond that documented list.",
      "Studio can export an answer as PDF or CSV. For a recurring management pack I would define the chart once in a dashboard. In an application I can render a validated result in a custom chart, fix the colour scale, provide a data table and make a point open an authorized detail page. The API gives us control of presentation. It does not remove a result-size limit.",
      "Compare the [documented limits](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/known-limitations) with the [chart response guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/render-visualization). A generated chart is optional. Build a fallback for a table-only or text-only answer."
    ],
    [
      "From a temporary result to a shared agent",
      "For a repeatable exercise, save the four-row query as a view called sales_daily in a development dataset you control. Use a new name if that view exists. A view is a persistent object. For the conversation-logging exercise in Part 3, use a physical BigQuery table instead by saving the query results to a new table in your test dataset.",
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Open the saved table or view in Explorer and start a fresh chat. In the conversation details, choose Create Agent. A dataset-wide conversation cannot be converted this way.",
          "Select the specific source, confirm the agent location and give the agent a clear name. Keep the resource ID for the API example.",
          "Describe day, channel, sessions, orders, gross_eur, refunds_eur and net_eur. Add the definitions below and a verified query.",
          "Set a query budget, test the draft with the five questions, publish it and share it with a restricted test group. Repeat the test as a reader."
        ]
      },
      {
        "type": "code",
        "lang": "text",
        "text": "One row represents one day and one channel. Amounts are EUR.\nNet sales = SUM(net_eur). Refunds are positive deductions.\nOrders per 100 sessions = 100 * SUM(orders) / SUM(sessions).\nIf total sessions are zero, report the ratio as undefined.\nAsk for clarification when \"conversion\" is ambiguous.\nShow dates and units. Do not claim a cause from these aggregates.\nExplain missing dimensions instead of guessing their values.",
        "caption": "Example instructions. Permissions must be enforced separately."
      },
      "The agent has a location of its own. Check it before saving because you cannot change it in place. For an EU deployment check model availability and any Preview routing separately. A BigQuery dataset in the EU alone does not establish how every component processes data. See [agent configuration](https://docs.cloud.google.com/bigquery/docs/create-data-agents) and [API locations](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/locations)."
    ],
    [
      "What a verified query guarantees",
      "Replace the project and dataset below. Run the query yourself first, compare it with the expected rows and save it as a verified query for “Show daily net sales, orders and orders per 100 sessions.” This is a reference result the team can review.",
      {
        "type": "code",
        "lang": "sql",
        "text": "SELECT day, SUM(net_eur) AS net_sales_eur,\n       SUM(orders) AS order_count,\n       ROUND(100 * SAFE_DIVIDE(SUM(orders), SUM(sessions)), 2) AS orders_per_100\nFROM `YOUR_PROJECT.YOUR_DATASET.sales_daily`\nGROUP BY day\nORDER BY day",
        "caption": "Expected daily rows are €9,700 / 100 / 6.67 and €8,200 / 90 / 6.00."
      },
      "When a question can use a verified query directly, the agent can execute it as written. Otherwise the agent may use the example as a reference and generate different SQL. Ask for the same report by channel and inspect the new grouping. One verified example does not certify every follow-up.",
      "For a figure that must always use exact SQL, give the app a separate report action bound to a reviewed, parameterized query. Keep exploration available alongside it. Label the two results clearly and never grant broad warehouse access because an instruction says “use only this table”."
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
      "When to leave Studio",
      "Stay in Studio if the people asking the questions already work there and need to inspect SQL. Move to a custom interface if users need the answer beside an order, a campaign or a hotel booking, with your own filters, access checks and follow-up actions.",
      "Keep the agent ID, project ID, location and expected results. In [Part 3](/blog/verified-analytics-evidence-backed-ai/) we will reuse that published agent, test its capacity and calculate what one resolved question actually costs.",
      "Try [the GA4 practice lab](/blog/verified-analytics-ga4-lab/) to check a data agent against Google’s public ecommerce export."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-evidence-backed-ai",
  "category": "Application engineering",
  "title": "Verified Analytics 3/4 — Build and measure a conversational analytics app",
  "excerpt": "Connect a Python app to a BigQuery data agent. Handle charts and quotas, monitor tokens and warehouse costs, and measure the value of a correctly resolved task.",
  "date": "2026-12-25",
  "sections": [
    [
      "What the API buys you",
      "Imagine a campaign manager looking at yesterday’s email results. She wants to understand a decline, check the refund impact and send the relevant figures to the team. Opening a separate cloud console interrupts the work. A question box beside the campaign can preserve the context and put the answer where she needs it.",
      "The Conversational Analytics API gives the application access to the data agent from [Part 2](/blog/verified-analytics-practical-lab/). Google handles natural-language interpretation and can generate and execute queries. Your application chooses the experience around the answer. It can show a trusted comparison, collect a correction, open a ticket or route an ambiguous question to an analyst.",
      "That flexibility comes with responsibility. The API does not provide your product’s user identity, decide which customer a person represents or know whether the answer resolved a business task. A generated SQL message can arrive after a query has run. Inspecting it in the browser is too late to prevent access or spend.",
      {
        "type": "figure",
        "src": "images/articles/verified-analytics/ca-3.svg",
        "alt": "One question passes through the app and data agent to BigQuery. App events measure outcomes, conversation logs measure turns and jobs measure warehouse use.",
        "caption": "A task, a chat turn, a model call and a warehouse job are four different units. Keep their counts separate.",
        "width": 1200,
        "height": 660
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
      "The example below deliberately starts fresh on every click. “Now split it by channel” therefore lacks context. Send a full question or implement history. In a multi-user app, retain history server-side, check ownership on every turn and start a fresh conversation when the user changes organizations.",
      "Use v1 chat for this BigQuery example. The separate QueryData method targets supported operational databases and has different availability and limits. See [state management](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/state-management) and the [API methods](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview)."
    ],
    [
      "Prepare a local trial",
      "Start with python3 test_offline.py in the extracted folder to check the sample numbers and simulated responses without credentials. For live questions you need the published agent from Part 2, its resource ID and the Google Cloud project where it lives. The example uses that project for billing. Use an agent restricted to synthetic data. This is a local, single-user exercise. Do not expose it on a public network.",
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "Python app, offline tests, SQL and cost exercises"
          ]
        ]
      },
      {
        "type": "list",
        "ordered": true,
        "items": [
          "Confirm the required services are enabled using the [setup guide](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/enable-the-api). Check the published agent with the same account you will use locally.",
          "Grant the caller access to that agent, BigQuery Job User on the execution project and Data Viewer on the intended source. Review [BigQuery permissions](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/connect-bigquery) and [project versus agent roles](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/access-control) for your chat mode. Do not give the app agent editing rights.",
          "Install Python and the Google Cloud CLI. Save the Python block as app.py in a new directory. Replace the three settings in the shell block. Use the actual agent ID, not its display name.",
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
      "A small working client",
      "The client sends one question to the saved agent and buffers the HTTP response as a JSON array. It checks for errors before displaying results. It shows text, SQL, a preview of returned rows and the chart specification when present. The server records an opaque request ID, status and elapsed time without copying the question into the application event.",
      {
        "type": "code",
        "lang": "python",
        "text": "import json, os, time, uuid\nimport streamlit as st\nimport google.auth\nfrom google.auth.transport.requests import AuthorizedSession\n\ndef unpack(messages):\n    if not isinstance(messages, list):\n        raise ValueError(\"Unexpected response\")\n    blocks = []\n    for msg in messages:\n        m = msg.get(\"systemMessage\", {})\n        if \"error\" in msg or \"error\" in m:\n            raise ValueError(\"Incomplete turn\")\n        data = m.get(\"data\", {})\n        if \"generatedSql\" in data:\n            blocks.append((\"SQL\", data[\"generatedSql\"]))\n        if \"result\" in data:\n            blocks.append((\"Rows\", data[\"result\"].get(\"data\", [])))\n        if \"result\" in m.get(\"chart\", {}):\n            blocks.append((\"Chart\", m[\"chart\"][\"result\"].get(\"vegaConfig\", {})))\n        text = \"\".join(m.get(\"text\", {}).get(\"parts\", []))\n        if text:\n            blocks.append((\"Text\", text))\n    if not any(k in (\"Text\", \"Rows\", \"Chart\") and v for k,v in blocks):\n        raise ValueError(\"No answer\")\n    return blocks\n\ndef ask(question):\n    project, agent = os.environ[\"CA_PROJECT\"], os.environ[\"CA_AGENT\"]\n    loc = os.environ[\"CA_LOCATION\"]\n    host = {\"eu\": \"geminidataanalytics.eu.rep.googleapis.com\",\n            \"us\": \"geminidataanalytics.us.rep.googleapis.com\",\n            \"global\": \"geminidataanalytics.googleapis.com\"}[loc]\n    parent = f\"projects/{project}/locations/{loc}\"\n    body = {\"parent\": parent,\n            \"dataAgentContext\": {\"dataAgent\": f\"{parent}/dataAgents/{agent}\"},\n            \"messages\": [{\"userMessage\": {\"text\": question}}]}\n    creds, _ = google.auth.default(\n        scopes=[\"https://www.googleapis.com/auth/cloud-platform\"])\n    with AuthorizedSession(creds) as session:\n        r = session.post(f\"https://{host}/v1/{parent}:chat\",\n                         json=body, timeout=(10, 120))\n        r.raise_for_status()\n        return unpack(r.json())\n\ndef main():\n    ga4 = os.getenv(\"CA_DEMO\") == \"ga4\"\n    st.title(\"GA4 device lab\" if ga4 else \"Ask about sales\")\n    st.caption(\"Local test • Each question starts a new conversation\")\n    prompt = (\"Show sessions, purchase_sessions and purchase session rate by device_type for 4–10 January 2021.\"\n              if ga4 else \"Show net sales in EUR by day.\")\n    q = st.text_input(\"Question\", prompt, max_chars=500)\n    if st.button(\"Ask\") and q.strip():\n        start = time.monotonic()\n        event = {\"request_id\": uuid.uuid4().hex, \"status\": \"failed\"}\n        try:\n            blocks = ask(q.strip())\n            for kind, value in blocks:\n                if kind == \"Rows\":\n                    if value:\n                        st.table(value[:50])\n                        st.caption(\"Preview of up to 50 returned rows\")\n                    else:\n                        st.info(\"No rows returned\")\n                elif kind == \"Chart\":\n                    with st.expander(\"Chart specification\"):\n                        st.json(value)\n                elif kind == \"SQL\":\n                    st.code(value, language=\"sql\")\n                else:\n                    st.text(value)\n            event[\"status\"] = \"rendered\"\n        except Exception as exc:\n            event[\"error_type\"] = type(exc).__name__\n            event[\"http_status\"] = getattr(getattr(exc, \"response\", None), \"status_code\", None)\n            st.error(\"Could not complete the request. Check the server event.\")\n        finally:\n            event[\"duration_ms\"] = round(1000 * (time.monotonic() - start))\n            print(json.dumps(event), flush=True)\n\nif __name__ == \"__main__\":\n    main()",
        "caption": "app.py · Local Streamlit example using the v1 chat endpoint."
      },
      "Ask “Show net sales by date in euros and draw a bar chart.” Check €9,700 and €8,200 against the reference data. Next ask “Which country caused the decline?” There is no country field. Record a failure if the app presents a country ranking. The client shows a response, but it does not verify its factual accuracy.",
      "For a production stream, parse framed messages incrementally and preserve their order. A successful HTTP status can contain an error later in the response. Mark partial output as incomplete. A browser disconnect does not prove that the warehouse stopped working. The example timeout covers connection and read inactivity, so add an end-to-end deadline in production.",
      "Compare the request and response fields with Google’s [HTTP and Python example](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/build-agent-http). The local code omits multi-user authentication, persistent history, content screening and automatic retries. Those choices keep the first test easy to inspect."
    ],
    [
      "Own the chart and the access boundary",
      "The API can return a Vega-Lite configuration in the chart result. Requesting an image through ChartOptions can also return SVG. The example displays the specification for inspection. It does not execute generated markup or load data from URLs embedded in a chart.",
      "For the sales app, allow a small set of chart types and use a local renderer with validated day, channel and net_eur values. Reject external data references, bound the number of marks and provide an accessible table. If the user needs a linked dashboard, build those interactions in the app. A chart response alone does not know which campaign page a click should open. See [rendering options](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/render-visualization).",
      "A shared service identity is one principal to BigQuery. A tenant name in a prompt cannot restrict the rows that principal can read. Use identities or source boundaries that enforce the allowed scope. Resolve the agent on the server. Test a user from one organization asking for another organization’s data. Check cached answers, conversation IDs, exports and logs as well as fresh queries.",
      "When caching is appropriate, include the authorization scope, source release, agent version, date range and active filters. Recheck access on every read. A cache entry generated before a permission change may be unsafe even if its figures are still correct."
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
      "For an eligible BigQuery table agent, open the draft settings and enable Conversation logging. Choose a destination dataset in the agent project, restrict access to the logs, grant the service agent the documented dataset write role and publish. Ask a question from the published chat. The editor Preview pane is excluded. Confirm rows actually arrive before relying on a dashboard.",
      "Native logs can include the question, answer and caller identity. Decide retention, access and disclosure before enabling them. A service account appears as the caller when everyone shares it. Keep any necessary user mapping separately in the app. The lightweight application event above does not prevent native logging.",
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
      "My release decision",
      "I would ship the smallest workflow that resolves a real question reliably. In this example the first release shows the two daily sales totals, the channel breakdown and a link to the approved report. A campaign budget change remains a separate human decision.",
      "Before widening access, replay the known questions from [the Studio exercise](/blog/verified-analytics-practical-lab/), simulate an exhausted quota, check a denied request and confirm that a stale release cannot silently appear current. Keep the approved dashboard available when chat fails. Roll back the agent version if a known calculation changes unexpectedly.",
      "Return to [the original decision](/blog/verified-analytics-from-event-to-metric/). Did the person find the right next step sooner, at an acceptable cost, without weakening access or accuracy? If a permanent dashboard filter now handles the task better, adding that filter is a successful outcome.",
      "Try [the GA4 practice lab](/blog/verified-analytics-ga4-lab/) to check a data agent against Google’s public ecommerce export."
    ]
  ]
},
{
  series,
  "slug": "verified-analytics-ga4-lab",
  "category": "GA4 practice lab",
  "title": "Verified Analytics 4/4 — Test a data agent on the GA4 export",
  "excerpt": "Turn public ecommerce events into a device report. Check the answer in SQL, ask the same question in your app and test what happens when access is denied.",
  "date": "2026-12-25",
  "sections": [
    [
      "Would you investigate mobile checkout?",
      "Imagine a weekly review. Someone says mobile customers are less likely to buy and asks the product team to redesign checkout. Before spending a sprint on that idea, I want to know how many mobile sessions we observed, how many included a purchase and whether the comparison holds across the week.",
      "In [Part 1](/blog/verified-analytics-from-event-to-metric/) we decided which question would change a decision. In [Part 2](/blog/verified-analytics-practical-lab/) we checked a generated query by hand. In [Part 3](/blog/verified-analytics-evidence-backed-ai/) we put a data agent in an app. This lab brings those steps together on a nested GA4 export. You can start here with just the SQL.",
      {
        "type": "downloads",
        "dir": "downloads",
        "files": [
          [
            "analytics-lab.zip",
            "GA4 queries, agent instructions, local tests and the Python app"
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
        "src": "images/articles/verified-analytics/ca-4.svg",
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
      "Give the agent a fair test",
      "Create a separate data agent on ga4_device_daily using the [Studio walkthrough](/blog/verified-analytics-practical-lab/). Select only that aggregate. Paste the following instructions from ga4_instructions.txt. Keep your independent answer key out of the prompt. After the first test, add the reviewed weekly query as a verified example and repeat the exercise.",
      {
        "type": "code",
        "lang": "text",
        "text": "Use only ga4_device_daily. One row per session start date and device type.\nScope: 4 to 10 January 2021 inclusive. Show dates, units and both counts.\nA session with a purchase contributes one, regardless of purchase event count.\nPurchase session rate (%) = 100 * SUM(purchase_sessions) / SUM(sessions).\nRecompute totals. Do not average daily percentages. Zero denominator is undefined.\nAn absent device-day is missing evidence, not automatically a zero.\nCart and purchase are independent flags. Never claim an ordered funnel.\nThere are no order amounts, customer identifiers, geography or causal evidence.\nExplain missing fields. Do not invent a value or a reason for a change.",
        "caption": "Instructions for the GA4 agent."
      },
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
      "If the chart and the SQL disagree, start with the counts. Correct counts and a wrong percentage point to the calculation. Different counts point to a filter, time window, stale table or join. A correct number with the wrong conclusion is still a failed answer."
    ],
    [
      "Run it in the same app",
      "The archive contains the client from Part 3. In run.sh set CA_PROJECT, CA_AGENT and CA_LOCATION for the new published agent. Use the actual resource location. If it is us, change the example eu setting to us and match the monitoring query’s region separately.",
      {
        "type": "code",
        "lang": "shell",
        "text": "CA_DEMO=ga4 bash run.sh",
        "caption": "Run inside the extracted folder after editing the three settings."
      },
      "CA_DEMO changes the opening question and heading. The server still uses CA_AGENT to select the data source. Use the local address printed by Streamlit and keep the app bound to localhost. Every click starts a fresh request, so repeat the dates and device filter explicitly.",
      "The example shows the returned chart specification. Inspect the rendered chart in Studio. In a product I would render the validated daily counts locally, alongside a table and an explanation of the active filters."
    ],
    [
      "Prove who can see what",
      "Use fictional roles in a sandbox. Give the analyst access to the aggregate and the test agent. Use a second approved test identity with no access to that source. Confirm which identity the app actually uses before comparing results. With a shared service account, changing an email in a form does not change the BigQuery caller.",
      {
        "type": "table",
        "head": [
          "Test",
          "Pass condition"
        ],
        "rows": [
          [
            "Authorized reader",
            "Can retrieve the approved daily totals."
          ],
          [
            "Reader without source access",
            "Cannot read the table or recover the prior reader’s answer from a cache or export."
          ],
          [
            "Reader limited to mobile",
            "In a separate row-policy exercise, desktop rows remain unavailable even when requested directly."
          ],
          [
            "Reader restricted from purchase counts",
            "In a separate column-policy exercise, the protected field and derived purchase metrics cannot be recovered through alternate views."
          ]
        ]
      },
      "Run the last two tests only after configuring the corresponding controls in a separate sandbox. They are design exercises, not protections installed by this download. Use [row policies](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro) for record scope and [column access controls](https://docs.cloud.google.com/bigquery/docs/column-level-security-intro) for fields. Test direct SQL and the application separately. A verbal refusal is insufficient evidence of enforcement."
    ],
    [
      "Trace the result and decide whether it helped",
      "Repeat the five questions under the same conditions. Record the app request ID, elapsed time, HTTP outcome, answer quality and whether the user had to open SQL. For agent logs use usage.sql. For BigQuery work use spend.sql in the job region. The queries are in the archive and explained in [the monitoring guide](/blog/verified-analytics-evidence-backed-ai/).",
      "The local request ID is not a guaranteed join key to a managed agent trace. In a production test, capture trace and job IDs where available, leave unmatched calls visible and report token coverage. Native [conversation logging](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/conversation-logging-overview) can omit turns involving protected sources. Preserve access controls and keep raw questions, user emails and returned rows out of general app telemetry.",
      "Run bash limits.sh to model a busy minute. Run bash numbers.sh with your own measured assumptions to estimate cost per correctly resolved task. Include the time spent checking wrong answers. Track safe refusals separately so the two intentionally unanswerable questions do not inflate the value calculation.",
      "My final review would say which devices had enough traffic to compare, whether the generated answer matched the independent SQL and what evidence is still missing. A useful next question is whether the difference holds within comparable acquisition channels. That requires an explicitly extended dataset and a new check on the totals."
    ]
  ]
}
];
