# Android 1.0.5 — Community services and login recovery

## High-level design

Home provides a short route to the existing member services. The feed, story and
announcement requests are independent, so a slow request must not block these
links. The same member permissions, adult eligibility screen, biometric lock and
server checks apply from every entry point. The release requires no database
migration, new API, new permission, or new SDK.

Member and admin sign-in use separate instances of the same phone verification
workflow. Each starts its WebView when a code is requested. Startup, restored
sessions and biometric unlock do not need the Firebase page. The phone's own
settings control device notification permissions. Unimplemented email and event
switches were removed.

## Detailed behaviour

- Community shortcuts live on Home. Profile keeps the member card, photo,
  address, household list and Settings. Notices has one link under View all.
  The notification bell is for the member inbox. The AI helper is accessible
  from Home and Explore, without another link in account settings.
- Home displays four links initially and twelve when expanded. Large text and
  narrow screens switch to two columns. Failed requests keep previous in-memory
  results, and Retry reloads the data. A successful empty result clears its rows.
- An unauthorized login or a delayed response from a previous session cannot
  log out the current member. Only an active session can expire. Manual logout
  starts one authenticated push-token removal before clearing local state.
- Phone verification retries one failed SDK load before sending. After sending
  starts, timeouts and cancellations require a member action. Old WebView events
  cannot complete a newer request. The existing server still verifies identity.
- Job and post taps wait up to 90 seconds for the member screens to open.
  Only the latest is kept in memory. Job alerts without an ID open Jobs.
- Post alerts open a detail screen using the authenticated, moderated feed.
  Each search requests at most three pages of 25 items. Older posts may need
  another search. A missing or hidden post shows an unavailable state. A comment
  alert opens the discussion. The payload does not identify a specific comment.
- A timed event closes registration when it starts. A date without a time
  closes at the next midnight in India. Unknown dates cannot be registered.
  The app rechecks before RSVP. The existing server has no matching cutoff.
  Google Maps receives the venue only after an explicit directions tap.

## Test before distribution

Run TypeScript, then run each script in scripts/test-*.mjs and
scripts/celebration/test_frames.py. The Home tests simulate platform calls.
Verify native behaviour separately. Test sign-in, recovery on a poor network,
cancel and retry, member and admin sessions separately, and biometric return.
Check the shortcuts in both languages, text scaling, and restricted Matrimony
access. Exercise a post alert on a locked and an unlocked phone, old and missing
posts, device notification settings, and registration around midnight.

Build with the Alpha profile. Keep public distribution and OTA unchanged.
Alpha shares the live APIs. Use synthetic data for any tester submissions.
The alpha-rebuild profile keeps the current remote version code. Use it only
for replacing a local candidate whose code has never been uploaded to Play.
Use the normal alpha profile for the next new release.
