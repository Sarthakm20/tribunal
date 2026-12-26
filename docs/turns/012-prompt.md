# Turn 012 — The comic-book court

Phase 11. Requirements: DS-1, DS-2, NFR-5. Presentation only.

Read `AGENTS.md`, `docs/decisions/0014-comic-book-court.md`, then `src/components/figure.tsx`, `figure-parts.tsx`, `colour.ts`, `throne-room.tsx`, `hall.tsx`, `opening-scene.tsx`, `court-home.tsx`, `seat.tsx`, `rulings.tsx`, `arguments.tsx` and `src/app/globals.css`. Start with a short plan and end with the report described in `AGENTS.md`.

## Hard limits

- **No agent run.** Never send a POST to any `/api` route, and never press "Start". The API key is disabled in this environment.
- **Original art only.** No character, actor, costume, prop, throne, logo, poster or scene from the TV series, and no "similar" version of one. Follow the descriptions below exactly; they are deliberately our own people. Do not add black curly hair with a fur cloak, silver or white-blond braids, a person of short stature, or a shaven-headed soldier in black armour.
- No back-end file, no new package, no protected file. Keep all tests.

## Look at your work

Render the art, look at it, improve it, repeat. Write a temporary script that renders components to an HTML file (for example with `react-dom/server`, run through Vitest or `npx`), then `node tools/shot.mjs <file.html> <out.png> [width] [height]` and open the PNG with Read. Do this **at least 4 rounds** for the figures (a contact sheet of all 8 at 480 px each, and again at 64 px) and at least 2 for each scene. Fix what looks wrong: eyes at different heights, necks that do not join, hands that float, mouths that look like scratches, outlines that cross faces. Delete the temporary files at the end.

## 1. Style

Inked comic-book art, sharp at any size:
- Ink outline `#120d0c`: outer contour 4 to 5 units in the 240 x 280 box, inner lines 1.5 to 2.5, drawn as filled tapering shapes where it matters (brows, jaw, hair).
- Flat colour plus one hard-edged shadow shape and one hard-edged highlight. No blur, no soft gradients on figures.
- Light: warm candle light from the left, a thin cold blue rim (`#8fb4e8`) on the right edge.
- Faces: adult proportions, head about 78 wide by 100 high; eyes with lid line, iris, pupil and one glint; nose as a shadow plane; mouth as an upper line plus a lower-lip shadow; cheek and jaw shadow; ears where hair allows. Serious, distinct expressions. Hair as large clumps with a few cut-in strands.

## 2. The 8 people (waist up, facing the viewer, slightly turned)

- **Herald:** cheerful man about 50, round face, big ginger moustache, flat plum cap with a quill, plum and cream quartered tabard, brass horn.
- **The Shield** (defence): broad woman about 45, light brown skin, cropped grey-streaked auburn hair, a healed cut through one eyebrow, square jaw; teal quilted coat with a leather shoulder guard; round teal and brass shield.
- **The Book** (defence): tall thin man about 65, long narrow face, olive skin, round spectacles, bald on top with grey side hair and a pointed grey beard; indigo scholar's gown, ink-stained fingers; open book.
- **The Sun** (prosecution): woman about 40, dark brown skin, black hair in a high wrapped bun with an amber headband, strong cheekbones, gold hoop earrings; saffron and rust gown with a wide patterned collar; staff topped with a sun disc.
- **The Spear** (prosecution): freckled man about 25, red-brown hair tied back, short stubble, long nose; grey-green gambeson with a sand scarf; spear.
- **Judge A:** woman about 70, fair lined skin, iron-grey hair in a severe low knot, high forehead.
- **Judge B:** heavy man about 55, deep brown skin, full black beard with two grey streaks, calm heavy-lidded eyes.
- **Judge C:** lean person about 35, tan skin, straight dark chin-length hair, one eye covered by a plain cloth patch.

The judges keep their robe colours and brooches and share one robe cut, pose, scale and finish. The right half of each judge's face is in a hard ink shadow with only the eye catching light: this is the mystery. No hoods anywhere.

Keep the `Figure` props, the robe colours used for the seals, and the lit, normal and dim states. With `detail={false}` drop fine lines so a 64 px figure still reads. Split into small files (for example `src/components/people/`), one per person plus shared face and hand parts.

## 3. The courtroom

Redraw `throne-room.tsx` in the same ink style as a medieval court of law: pale grey-blue stone with visible blocks and ribbed vaults, a tall traceried window behind with cold moonlight and a little snow falling outside, timber galleries, iron candle rings, dark red banners with the app's own seal, a raised judges' bench with three high-backed chairs, a railed dock in front. Keep our own plain stone throne, small, above the bench. Crisp edges; text over it stays readable through a scrim only where the text is.

## 4. The entrance (title screen)

A comic cover filling the screen: the three judges large at the back, shoulder up, half in shadow; the four advocates in front of them, bigger and brighter, defence pair on the left and prosecution pair on the right, props crossing the edges, the empty dock between them. All seven faces are completely visible on 1280x720, 1440x900, 1024x768 and 375x812 (use a separate tall composition for the phone). The title "The Final Judgment" sits in the lower third in large carved-stone lettering of our own: solid ink offset shadow, bevel by hard colour steps. Keep the subtitle, sentence, buttons and links. No text covers a face, and nothing scrolls.

A little motion: candle flicker, falling snow, and a slow 1 to 2 percent parallax drift between judges and advocates. All of it stops with `prefers-reduced-motion`.

## 5. Opening scene, seats, rulings

They use the new figures and the new ink style. The accused stays an anonymous person seen from behind, redrawn in ink. Dialogue box, signs and panels get crisp ink borders to match. Verdict text and both verdict values keep equal visual weight; judges stay in the order A, B, C.

## Done when

`npm run typecheck`, `npm run lint`, `npm test` and `npm run build` succeed, and you have looked at every screen listed above.
