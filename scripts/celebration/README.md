# Celebration turntables

## Scope

The 2027 catalog contains 123 greetings across 95 local dates. State, national and community entries share the same calendar. These are greeting dates. Only the published schedule includes the administrative day off after Nuakhai.

## Annual recurrence

The app keeps the archived 2026 list and the published 2027 dates. For subsequent years it reuses the event names, artwork and messages, calculating moving dates offline. There is no annual data import or hard-coded final year. The check suite covers years through 2100.

- Civil holidays keep their month and day. Family Sundays follow their weekday rule.
- `solarRules.ts` calculates sidereal solar crossings and regional day boundaries. Onam follows the Shravana nakshatra in Chingam.
- `lunarRules.ts` estimates tithis for coastal Odisha and skips intercalary months. It uses the time of observance for each festival, such as evening for Diwali.
- `faithRules.ts` computes Gregorian Easter and its related dates, Shahenshahi Navroz and Islamic dates. It checks for the Umm al-Qura calendar on the device and falls back to arithmetic Hijri dates. The catalog permits two occurrences of one observance within a civil year.

The calendar marks projected moving dates with ≈. Calculations cannot anticipate official announcements, local moon sightings or temple decisions. The app compares each Indian calendar label to the device's local civil day. It caches up to four annual results in memory. Each group can fail independently so that a missing calendar capability does not block sign-in.

## Selection and themes

The root ThemeProvider follows the local date at midnight and on foregrounding. It resolves the state list first, then the central list, then community observances. Duplicate titles use the Odisha date. Distinct events sharing a date stay available through Next occasion on the welcome and feed. That choice lives in memory for the current day. The calendar shows all of them, including administrative days off without greetings.

English titles are stable keys for bilingual messages and signature hues. Related events share a model from the 13 available sculptures. The peace category uses the lotus. The theme derives unique light and dark palettes from the event identity. Existing error, warning and success colors stay semantic. Primary fills target white labels, and primaryLight is the contrasting foreground for small text. This changes neither the persisted system/light/dark choice nor user data. The feed uses a poster, and only the open greeting decodes a turntable. All assets are local. No API, sensor permission or new production dependency is required.

## Rendering and playback

Run `node scripts/celebration/render.cjs` from the mobile project with the project dependencies installed and Python 3 with Pillow on PATH. The model builders generate colored 3D polygons. The renderer projects 36 views from −35° through +35° at 2° intervals, resolves occlusion with a depth buffer, and adds directional lighting and soft shadows. The encoder writes a transparent WebP texture and a PNG fallback per scene. Commit both files with any model changes.

`Turntable.tsx` clips a 6×6 grid of 336 px frames. The atlas is approximately 15.5 MiB of decoded RGBA pixels. Only the current welcome scene loads a turntable. Dismissing the sheet unmounts the texture. The smaller poster is visible during loading and if decoding fails. Keep the encoder and component grid size and rest index (26) in sync. A horizontal drag scrubs through the views. Vertical motion scrolls the sheet on smaller screens. The opening turn alternates direction with the year and cycles through four poses. Reduced motion skips the introductory turn. Tap the Home illustration to replay it.

## Checks

- Run `node scripts/test-calendar.mjs`, `node_modules/.bin/tsc --noEmit`, and `python scripts/celebration/test_frames.py`.
- In an offline preview, check a regular date, 5 July 2027 and 29 October 2027. Try swiping both ways across the model, dismissing the greeting, and scrolling the feed. Check screen reader actions, reduced motion and large text on a physical device before release.
