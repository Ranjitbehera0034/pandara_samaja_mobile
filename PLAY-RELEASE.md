# Play release · Pandara Samaja

## Design

The portal and admin API clients keep their existing, separate authentication. Settings now links to the child safety standards and lets members report any person or content, mark a child safety concern, or request account deletion without uploading attachments. The age screen wraps the Matrimony directory so its children do not mount before approval. The server independently enforces eligibility. The approval applies to a person identified by membership and mobile, never an entire household.

## Screens and API

- Settings sends text and a child flag to POST /api/portal/safety. Include the person or content, feature and time. The separate deletion confirmation posts to /api/portal/deletion-request and returns a receipt. Closing a case does not erase records.
- Matrimony reads GET /api/portal/eligibility on focus. POST requests verification. Pending, unknown, denied, revoked and network failures keep the directory closed. No identity document is collected. Only grant access after checking the actual individual and number. Denied users can request reconsideration through support.
- Admin → Reports → Safety, deletion & age requests uses GET /api/admin/safety and POST /api/admin/safety/:id. Check the queue routinely, including historical chat reports. Investigate and act before closing. Review existing grants when household numbers change. Do not approve shared or ambiguous identities.
- Both admin candidate paths require a verified age. Review existing profiles missing age or birth date. Android gallery flows open the system picker directly. The AI notice describes Gemini and recent messages.

## Release order and regression checks

1. Apply backend migration 033 after 020 in staging, then stage the backend and this app together. Older clients cannot request approval or supply candidate age on approval. Coordinate the rollout and have updated admin clients ready. Do not publish an OTA from this checklist.
2. Test signed member and admin sessions separately. Use two phones in the same household. Test reporting from Settings, chat report and block, deletion receipt, verification and revocation, direct navigation and offline retry. Check both languages, denied media permissions and profile, leader, expense and announcement pickers.
3. Prepare a synthetic, isolated reviewer account and test it twice from a clean install. Use Firebase's test phone number configuration with a dedicated fictional number and restricted test data. Do not put a code in the client, enable global bypass or expose real member data. Supply details only in Play Console App access. Include a verified adult reviewer path and safe access to restricted roles.
4. Confirm EXPO_PUBLIC_API_URL and EXPO_PUBLIC_NEWS_API_URL use the intended HTTPS hosts. Check the signed AAB manifest, target API, 16 KB native support, signing, version code, crash reports and supported devices. Check public legal URLs from outside the deployment region.
5. Confirm the exact listing identity, monitored child safety contact, 18+ audience and applicable minor restriction, UGC and IARC answers, privacy, deletion and Data safety forms. Include blood group, family information, logs, identifiers, communications, media, AI and safety requests. Review ads, financial, health and news declarations, and media rights. Do not submit until release behavior and declarations agree.
