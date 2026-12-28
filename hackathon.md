# Hackathon log

- **Project:** Do You Remember?
- **Event:** Build Break
- **What it does:** Families find childhood memories by place and year, add their own and send someone a question inspired by a public prompt.
- **Live app:** https://pleasant-mallard-914.convex.site/
- **Repo:** https://github.com/Batsirai/remember
- **Frontend:** Convex static hosting
- **Convex deployment:** https://pleasant-mallard-914.convex.cloud
- **Components:** @convex-dev/static-hosting
- **Partner stack:** convex, mastra
- **Convex features:** schema, tables, indexes, queries, mutations, actions, components
- **Auth:** none
- **AI models:** none
- **Started:** 2026-12-27T19:43:38Z
- **Last updated:** 2026-12-28T03:43:52Z

## Partner evidence

- **Convex:** Indexed city, country and continent collections support year filters, separate submissions, internal moderation and receipt-based withdrawal. The deployed static hosting component serves the frontend. Browser checks exercised public reads on the isolated production deployment (`convex/schema.ts`, `convex/bank.ts`, `convex/convex.config.ts`, `tests/convex.test.ts`).
- **Mastra:** A two-step workflow inside a Convex Node action resolves a starter and creates a guessing game with a follow-up. Verified on the hosted Harare bicycle card without a model call (`convex/play.ts`, `src/data.ts`, `tests/convex.test.ts`).

## Log

### 2026-12-27 - working tree
Built a draggable globe, a searchable place directory and five collections of childhood prompts. Added a private, illustrated page, a short book wizard, PDF export and an optional invitation containing a question. The separate review queue accepts public ideas with permission.
Ten automated tests passed. Local browser checks covered city creation, a second memory, withdrawal, a downloaded book and the absence of private story text and child names in observed HTTP requests.
The start time comes from local source file evidence, after earlier concept work. There are no commits in this local checkout. The repository field records the configured remote. Public visibility and hosted partner execution are unverified.

### 2026-12-27 - working tree
Removed the book wizard, child intake and PDF generator. Visitors can add a memory at the level they know, leave the year blank, explore an exact year or decade, and send a public question. The book action opens an external family atlas.
Added country taps, regional browsing, on-device editing and a separate adult review path. Indexed Convex reads include narrower places without assigning broad memories to a town. The Mastra action receives only public identifiers.
Thirteen automated tests passed, including validation of the place directory. Local mobile and desktop browser checks covered the globe, year filters, invitation privacy, edits, review offers and withdrawal. Static builds were checked separately.
The first browser checks ran with an in-memory backend. The subsequent deployment runs on an isolated Convex development project.

### 2026-12-27 - working tree
Deployed Convex functions, five indexes and the static hosting component. Verified all 50 published files against the release build. The 13 automated tests passed again with generated bindings.
Used the hosted Harare bicycle question on the original guest deployment to check the Mastra action, browser-only saving, city and region navigation and date filters. A second browser received the question without the private entry.
The live check used a fictional device entry and inspected the adult permission control. Queue mutations and moderation were tested locally. The repository field is the configured remote. Public access and contest submission are unverified.

### 2026-12-27 - working tree
Confirmed the public repository at [Batsirai/remember](https://github.com/Batsirai/remember) and updated the project link. The release passed all 13 tests and a fresh production build. The hosted app returned HTTP 200.

### 2026-12-27 - working tree
Added a Milky Way background and a shaded Earth using AlreadyLoved atlas textures. D3 keeps the city pins and country tap targets aligned with the rotating globe. Tested the WebGL and software renderers and the untextured fallback locally. At this stage the guest site still served the previous build.

### 2026-12-27 - 7c9829e
Merged [the Milky Way globe](https://github.com/Batsirai/remember/pull/1) and released it to an account-owned Convex production project. Deployed the functions, five indexes and static hosting component. The new site includes the starter cards. No guest submissions were transferred.
All 13 automated tests passed and all 54 hosted files matched the build. At desktop and mobile widths, the [Harare question](https://pleasant-mallard-914.convex.site/?place=harare&card=bikes&utm_source=friend) opened the Mastra game. A private save stayed out of the invitation. These checks made no submissions to the public review queue.
