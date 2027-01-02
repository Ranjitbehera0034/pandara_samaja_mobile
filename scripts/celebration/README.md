# Celebration turntables

The signed-in welcome sheet selects the chariot on Ratha Yatra, the diya on Diwali and the lotus otherwise. The feed uses a still image from the same view, with the existing photo taking priority for other pictured holidays. All assets are bundled. No network, device sensors or new permissions are needed.

## Rendering and playback

Run `node scripts/celebration/render.cjs` from the mobile project with the project dependencies installed and Python 3 with Pillow on PATH. The model builders generate colored 3D polygons. The renderer projects 36 views from −35° through +35° at 2° intervals, resolves occlusion with a depth buffer, and adds directional lighting and soft shadows. The encoder writes a transparent WebP texture and a PNG fallback per scene. Commit both files with any model changes.

`Turntable.tsx` clips a 6×6 grid of 336 px frames. The atlas is approximately 15.5 MiB of decoded RGBA pixels. Only the current welcome scene loads a turntable. Dismissing the sheet unmounts the texture. The smaller poster is visible during loading and if decoding fails. Keep the encoder and component grid size and rest index (26) in sync. A horizontal drag scrubs through the views. Vertical motion scrolls the sheet on smaller screens. Reduced motion skips the introductory turn.

## Checks

- Run `node --experimental-strip-types scripts/test-calendar.mjs`, `node_modules/.bin/tsc --noEmit`, and `python scripts/celebration/test_frames.py`.
- In an offline preview, check a regular date, 5 July 2027 and 29 October 2027. Try swiping both ways across the model, dismissing the greeting, and scrolling the feed. Check screen reader actions, reduced motion and large text on a physical device before release.
