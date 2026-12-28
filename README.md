# Do You Remember?

[Open the memory bank](https://pleasant-mallard-914.convex.site/) · [Try a question from Harare](https://pleasant-mallard-914.convex.site/?place=harare&card=bikes&utm_source=friend)

Where did you grow up? What do you remember?

A childhood memory bank for families everywhere. Spin the globe, tap a country, choose a city, or start with a continent. Keep a few words on this device or deliberately offer a story for review. The year is optional.

## A one-minute visit

1. Open **Harare**. Try the bikes and ice cream memory. Ask someone what they would order today.
2. Choose **Add my memory**. A fictional demo line works well here. “I ate the cherry first. My sister saved hers for the very last bite.” Set the example year to 1991 and save it in this browser.
3. Open **Who else remembers?** The invitation carries a question from the public card. Your words and year stay on your device.
4. Browse **Zimbabwe** and choose **1990s**. Browse **Africa** and enter **1991**. The same memory appears in both places. A country-only entry never becomes a claim about a specific town.
5. Search **Lagos**, try **Add a memory** and inspect the voluntary public review option. Use fictional examples in local testing. Under **My memories**, withdraw an offer or edit a device entry.
6. The free book link opens the existing [AlreadyLoved family atlas](https://alreadylovedkids.com/globe/). For a matched city, open Menu → Free bedtime book there. The memory bank has no child intake, book wizard, checkout or PDF generator.

## Local development

Use Node 22.13 or newer. The build was exercised with Node 24.

```sh
npm ci --ignore-scripts
npm run check
npm run dev
```

Open http://127.0.0.1:5173/. Without a configured backend the loopback-only Vite fixture runs the actual registered Convex functions and a two-step Mastra workflow in memory via convex-test. The fixture resets with the process. It never enters the production bundle. Private entries, pins and withdrawal receipts persist in the browser until removed or cleared.

- **npm run check** runs the test suite, TypeScript and a production build.
- **npm run index:places** rebuilds the city index, country and continent labels, ISO lookup and server-side validation data from pinned packages. Treat the directory as one snapshot. Migrate existing keys before changing those dependencies.
- **npm run build** produces dist/. With no VITE_CONVEX_URL a static preview supports exploration, local saves and question sharing. It hides review and server-only follow-ups.
- **npm run site:upload** is the separate Convex Static Hosting upload step for a configured, authorized development project with the component already deployed. For production, follow the [release notes](RELEASE.md) to verify the destination first.

## What connects to what

**Convex** stores only stories deliberately submitted for review. Each entry has an explicit scope, derived regional keys and an optional year. Indexed reads combine a place with status and a year range. Pending and withdrawn items never appear in the public results. Review is an internal function. Submission withdrawal uses a random browser-local receipt.

**Mastra** takes a public place and prompt ID in a Convex Node action, finds the approved starter and creates a related family question and activity. It receives no free text from the family. It works without an AI model or paid API.

**AlreadyLoved** receives a link to one of 11 matching city pages or the globe home. The link includes a campaign source, with no memory text, year, child name or custom place. A free bedtime book can be created on that site. The two databases are independent.

## Boundaries

A device entry is readable by anyone who can use that browser profile. An adult may privately edit or delete it. A separate review submission is visible to the reviewer and becomes public only upon approval. Preserve your browser data if you want to withdraw a submission. Clearing site data removes both entries and receipts. Custom places use an approximate nearby pin and remain local.

The app has 14 seeded cities across six inhabited continents. Founder memories, imagined examples and prompts are labelled separately. No community counts or dates were invented for founder memories. The directory contains 172,220 localities. Directory coverage and map boundaries have limits. The continent assignment uses one browsing category per country or territory. Search works even where the globe is too small for a country or city label.

[Verification guide](tests/browser-smoke.md) · [Sources](SOURCES.md) · [Build log](hackathon.md)
