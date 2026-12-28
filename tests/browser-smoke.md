# Browser acceptance checks

Run the development build with no remote URL and fictional entries. Use a fresh browser profile. Repeat key paths at 320, 390, 768 and 1280 pixels wide. The independent static build should also be checked at 360 and 1366 pixels.

- Drag the globe. A drag must never open a country. Tap the centre of Chad and confirm the correct country. Check that the Rio label cannot cover the Harare pin on mobile.
- Visit Harare. Open the bicycle memory. The Mastra question mentions travelling there and the activity mentions pedalling.
- Submit a future year and an invalid date. The form must retain the text and reject the year. Correct it to a valid four-digit year, then save on this device. Refresh and check the result. Confirm that no request during a private save contains the memory or year.
- Preview the friend invitation. It may contain a public question and place code. Check the clipboard, referral URL, book URL and local events for absence of the entered story, year and any private labels. Opening an exact year filter does request that public search range from the bank.
- Browse up to Zimbabwe and Africa. Check all years, a matching decade, a matching exact year, a different exact year, and no year. Add an undated continent entry and a country entry. They must never appear under a narrower location.
- Search for Mutare, Zimbabwe. Add a memory, refresh, edit it, then delete it. Add an unlisted town beside a nearby pin. The custom label must remain local and absent from shared links.
- In My memories, start a separate offer for an existing device entry. The public form must be blank. Require adult consent. An offer is hidden from the feed until approved. Withdraw it in the submitting browser.
- Match the city fragments in shared/library.ts against the public atlas catalogue. Verify the fallback for an unlisted city. The book action opens a different site.
- Serve dist/ with no configured cloud endpoint. Confirm the private entry flow works, public controls are hidden and the browser never calls the local test fixture.

## Milky Way view

- At 320, 390, 768 and 1280 CSS pixels, check that the sky fills the hero, the city search opens over the globe and the Harare pin is clickable. Open Harare, then return to the world.
- Drag from the Atlantic, then release. Confirm the globe stays on screen. Use left and right arrow keys to rotate and verify the pins return to their starting points.
- Reload with WebGL disabled. Check that the city-light and cloud layers still render on the software globe and Harare remains selectable.
- Block the Earth texture and reload. Check that the D3 fallback still opens Harare. Unblock the texture afterwards.
