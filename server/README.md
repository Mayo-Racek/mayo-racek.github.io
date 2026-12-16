# Aether client preview

Keep MR_MEASUREMENT unset on the live site. This is server GTM Client Template editor source, with no tags or infrastructure deployed.

1. In a separate server workspace create a Client Template called Aether. Paste aether-client.js into Code. Permit request path, method and body, running the container and returning a response with status. Save and instantiate the client. Check compilation and permissions in Preview.
2. Use a test endpoint on a separate host with MR_COLLECT_ENDPOINT pointing at its /e route and MR_MEASUREMENT=on for a test build. Run node scripts/check-aether.mjs for the local mock test.
3. In a clean browser deny analytics, click links and verify no collection request or analytics identifiers. Accept C0002 and verify one new page_view. Withdraw and verify the queue and both cookies clear. Repeat on mobile and check visibility changes. Each active_ms value is incremental. Use the maximum scroll depth per page.
4. Only bind destination tags to this client with aether_analytics true. Validate the consent integration independently. Client-supplied values are untrusted. Do not enable a parallel browser GA4 route. Verify session mapping and GA4 DebugView before release. Deduplicate across batches by event_id downstream. A 204 indicates client completion only.
5. Reject unexpected origins and limit request size and rate at the edge. Restrict logs to counts and response codes. Verify the privacy notice and retention settings before enabling collection.

## Added interaction signals

Reading start requires 10 focused seconds after scrolling into content. Completion requires 45 focused seconds and 90% progress. Both are proxies. Code copies require clipboard success. The first figure or flow diagram triggers diagramViewed at 35% visibility. X-ray opening requires a manual action. Related articles and GitHub repository clicks indicate intent. Email preparation remains a draft.
