# Build Break release notes

**Pitch**  
A map can show a child where you grew up. It takes a person to remember the bike ride for ice cream. Do You Remember? lets families find a childhood moment by place and year, add their own, and ask someone who was there.

## December 27 deployment

[Open the deployed app](https://amiable-rat-317.convex.site/). This independent Convex development project has a temporary lease until January 1, 2027 at 6:12 p.m. Toronto time unless claimed. All 50 published files matched the local build. The deployed experience was checked on mobile and desktop, including a new visitor following a public invitation. The tests used browser-only memories. No test contributions were sent to the shared bank.

## Hosting

Target an independent Convex project with **@convex-dev/static-hosting**. The component owns the root of the site's HTTP routes. The app reserves /api for future custom HTTP actions. The Vite client talks to the project's own Convex endpoint. No changes to the AlreadyLoved project, existing /globe Worker or customer data are needed.

- The configured target is a new hackathon deployment. No existing AlreadyLoved deployment or credentials belong here. Verify the account and isolated target before any release.
- After authorization, deploy the backend to the isolated development deployment, then run **npm run site:upload** against the same deployment. The uploader builds with the selected deployment's public VITE_CONVEX_URL. Use the resulting HTTPS site for acceptance checks. A temporary unclaimed project has a time limit. Claim it before relying on its URL for judging.
- An alternative static host can serve dist/ at the origin root using HTTPS. To include the shared bank, build with the separately deployed project's public VITE_CONVEX_URL. A standalone static preview without this endpoint omits the live partner functionality.
- This version is an intentionally new schema for an isolated project. It must never be deployed over the earlier draft or an existing application containing data without a migration plan.

## Moderation

Use the restricted Convex dashboard to inspect the internal bank.queue. Check author permission, routing, language, age-appropriateness, privacy and third-party rights. Reject entries with exact addresses, private contact details, names of children or identifying details. Use internal bank.review with the id and either published or declined. Declining deletes the submitted entry. Users can withdraw a pending or published entry. Already downloaded copies cannot be recalled.

Public shelves show up to 60 matching entries ordered by year, with undated entries last. Exact, decade and undated filters run in indexed queries. Place discovery samples 100 recent approved submissions and displays up to eight extra city pins. Editor examples and local memories are separate. The queue has global caps of 100 pending entries and 12 recent pending entries in one minute. These are basic limits. Before a wider public launch, staff the review process, provide a withdrawal contact for lost receipts, and add per-sender abuse controls and a retention policy.

## Acceptance and rollback

1. Check the chosen site without a session, in a new mobile browser and on desktop. Test country taps, text search, city links, years, opt-in, the Mastra prompt and an external atlas link. Confirm no hidden review material or device-only text reaches another visitor.
2. Only with approval for test writes, offer a clearly fictional example. Verify invisibility in a second browser, internal review, publication on the correct three shelves and withdrawal. Confirm receipt data is never returned.
3. Verify the public source from a signed-out browser. Add verified URLs to hackathon.md. Review the current [Build Break](https://buildbreak.sh/) rules before any separately authorized submission.
4. If a release fails, stop traffic to this independent site or restore the previous tested static build and compatible functions. Disable submissions while investigating. Preserve any approved records and receipts. There is no AlreadyLoved release to roll back.

## Acquisition test

Try the public Dairy Queen question with the first ten founding families after release approval. Ask who came to mind, what they remembered and whether the question was worth sending. Over seven days, count unique referred visitors who save or submit a memory, then separately count opens of AlreadyLoved. A copy click is intent. Only a recipient visit is evidence of a referral.

For a first directional test, keep the prompt if at least three different households arrive via family invitations and add a memory. If no referred household contributes after all ten families have tried the invitation, revise the question before adding features. One or two is inconclusive. This is a proposed test, not measured traction.

The browser dispatches local dyr:milestone events with an event name, version and allowlisted channel. There is no live analytics connection or unique-household tracking. Use consented follow-up or a separate approved measurement integration. The book link carries a fixed campaign code. It does not transfer private content.

## Future reuse

A future AlreadyLoved client can read bank.shelf with a public place key and optional when filter, then show a few approved memories as examples to jog recall. Fetch on demand so withdrawals take effect. Leave the parent free to tell their own story. No automatic text insertion or database merge is implemented.
