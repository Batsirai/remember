# Build Break release notes

**Pitch**  
A map can show a child where you grew up. It takes a person to remember the bike ride for ice cream. Do You Remember? lets families find a childhood moment by place and year, add their own, and ask someone who was there.

## December 27, 2026 production release

[Do You Remember?](https://pleasant-mallard-914.convex.site/) runs on an account-owned Convex production deployment in the independent `do-you-remember` project. The original guest link expires. Replace it in saved invitations. Browser memories and withdrawal receipts stay on the origin where they were created. No guest submissions were imported.

Release [7c9829e](https://github.com/Batsirai/remember/commit/7c9829e10e1f4a65dda375ed344c5eb016ff4e6f) passed 13 automated tests. All 54 published files matched the build. Desktop and mobile browser checks covered the Milky Way globe, Harare game, private saving and public invitation. No test stories went into the production queue.

## Hosting

Convex Static Hosting serves the frontend at the site root. The Vite client calls the same deployment’s Convex backend. The AlreadyLoved app and family atlas have separate hosting and data. Merging a pull request does not publish the frontend.

Use a signed-in Convex CLI and verify the project and production deployment before releasing. Run these checks from the repository root in a fresh shell.

```sh
npm ci --ignore-scripts
export CONVEX_DEPLOYMENT=prod:pleasant-mallard-914
export VITE_CONVEX_URL=https://pleasant-mallard-914.convex.cloud
npx convex dashboard --prod --no-open
npm run check
```

Confirm that the dashboard points to `do-you-remember` and `pleasant-mallard-914`. Stop if either differs. For approved backend changes, review the schema and migration plan first, then run `npx convex deploy --codegen disable`. For an approved frontend release, upload the tested build from the same shell with `npx static-hosting upload --prod --dist ./dist`. Check the public site and the [Harare invitation](https://pleasant-mallard-914.convex.site/?place=harare&card=bikes&utm_source=friend) after upload.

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
