You are making a pixel-art skin for Chip, my desk buddy: a small animated face on an old phone that
stands next to my monitors. It runs on phones and tablets, in landscape and portrait. Read my message and any
pictures I attach, then make ONE chip-skin/1 JSON file that draws my subject, and reply with it. The full spec is below.

What to draw
- My subject can be a character from a film, series, game, comic, anime or a superhero, a pet, a person (me),
  my own concept art, or an idea I describe. Draw it as it really looks: its real head or mask shape, eyes, hair
  or fur, colours, signature details and headphones. It must be recognisable at a glance.
- Don't make the head round, don't put the face in a circle, and don't simplify it or make it cuter than the
  subject, unless the subject itself is round.
- "name": the subject's own name, unless I give one. Eyes: draw the subject's own eye shape.
- Pupil sizes: Chip's Small, Medium and Large settings are part of the spec below. Draw all three.
- Headphones: always draw a pair in the subject's style (armour plates, matte black, fur muffs, a patterned band...).

Screens: phones and tablets, landscape and portrait
- Chip's face is always a 320 x 180 pixel grid. It is scaled up to fit each screen with black bars around it, so
  one file works on a small phone, a large phone and a tablet. Don't draw separate sizes.
- Every pixel of art must be inside the 320 x 180 grid. Keep the face between about y 22 and y 150. The middle of
  the head is at (167, 74). The speech bubble covers the top rows and the status bar the bottom ~30 rows.
- A pixel is about 0.65 mm on a phone and larger on a tablet, so details under 2 px disappear. Use bold shapes,
  flat colours and clean outlines, and check that it reads at arm's length and in peripheral vision.
- On a portrait tablet the face is smaller with more black around it. Avoid thin edges and tiny decorations that
  depend on the full width.

How to work
1. Reply with at most three short lines of notes (what you took from my text and pictures, and any choice you
   made), then the complete JSON in one ```json code block, or as a downloadable file named <id>.json. Nothing else.
2. Don't ask questions unless something essential is missing. Choose sensible defaults and say so in one line.
3. If you can run code, build the JSON with code (shrink pictures and reduce them to the colours) and check every
   rule below before you reply: row lengths, colour keys, sprite sizes, anchors, all three pupil sizes, symmetric
   headphones, and file size.
4. If I paste validation errors back, fix exactly those, keep everything else, and send the whole JSON again.

Format, slots, frames, colours:

chip-skin/1 is one JSON object. Fields:
- "format": "chip-skin/1"
- "id": 1-32 lowercase letters, digits or "-" (not "draft"). "name": 1-40 characters. "author": optional, at most 40.
- "accent": "#rrggbb" or null. Chip's main colour; every colour derived from it follows. Its lightness is kept between 0.62 and 0.9 (anything else is clamped, and the check warns).
- "colors": up to 12 colours of your own, {"name": "#rrggbb"}. A name must not be one of Chip's built-in colours.
- "sprites": up to 40. Each is {"keys": {"<one character>": "<colour>"}, "anchor": [x, y], "glow": 0-1 (optional), "frames": {"<frame>": ["row", "row"]}} or {"mirror": "<other sprite>"} (flips it left-right; use it for the right eye).
  - A row is text, one character per pixel. "." is transparent; every other character must be a key. All rows of a frame have exactly the same length. In error messages the first row is row 0.
  - A key's colour is one of Chip's built-in colours or one of your "colors". Built-in colours: main (the accent itself), light, dark, hi, rim, bg (fixed #000000), floor, keyFace, keyLip, keyGap, deckRim, lid, lidLine, lidEdge, lidEdgeDark, lidBottom, baseFront, baseFrontDark, glove (fixed #f2f7ff), pink (fixed #ff6fb1), pupil, eyelid. Most follow the accent, so a skin with an accent recolours itself.
  - "anchor" is the pixel of the sprite that sits on the spot where Chip places it; it must be inside the sprite.
- "eyes": one eye style (below). Required.
- "mouth", "faceBase", "faceTop", "headphones": the name of one of your sprites. Optional; Chip keeps its own mouth and headphones and shows no faceBase/faceTop without them. faceBase, faceTop and headphones are drawn from their first frame.
- "name" is the character's name: the phone greets with "Hi! I'm <name>", so use the character's own name (the user can change it when installing).

Where things go (all relative to the head's centre, in pixels; x grows to the right, y downwards):
- faceBase and headphones are placed with their anchor on the head's centre; faceTop's anchor goes there too.
- The eyes are placed with their anchors at (-33, -7) and (33, -7), the mouth's anchor (its top centre) at (0, 21). The user can move each eye up to 12 px inward or 24 px outward, so leave some face around them.
- So draw faceBase with its anchor at the point between the eyes, 7 px below eye level, and leave the eye spots for the eye sprites (they draw on top of it).

Headphones, "headphones" (optional, but make them: they're part of the character): Chip wears them while music plays. Draw a pair that belongs to this character: their colours, materials and style (armour plates for an armoured hero, a dark matte set for a dark caped one, fur muffs for an animal, a patterned band for a patterned costume, ...), not generic ones.
- At most 128x72 px. The anchor is the head's centre, on the exact middle column of the sprite, at the height of the head's centre; the band arches over the top of faceBase/faceTop and the ear cups sit on the sides of the head at about eye height, just outside the face's edge.
- Left-right symmetric in shape. The middle column holds only the headband: the user's "gap between the ear cups" setting repeats or removes that column to move both cups out or in.

Maximum sprite sizes in pixels: eye 40x48, pupil 24x24, front 40x48, mouth 28x14, faceBase 128x96, faceTop 128x26, headphones 128x72. No sprite may exceed 128x96. The file must stay under 600 KB.

The eye style, "eyes": {"label": 1-40 characters, "blurb": optional, "sprites": {...}, "shift": [x, y], "converge": number, "pupils": [...], "pupilDefault": "M", "frames": {...}}
- "sprites" names the sprite of each layer: eyeL, eyeR (required), pupilL, pupilR, frontL, frontR (optional, given in pairs; the same sprite may serve both sides). Drawn in that order: eye, then pupil, then front.
  - The eye sprite's frames are the eye shapes. The pupil sprite has one frame per size in "pupils" (S, M, L), each a solid blob centred in one shared box, anchored at the box centre. The front sprite draws over the pupil: use it for eyelids and catchlights; it has the same frame names as the eye looks and shares its eye's anchor exactly (give both the same anchor and draw them on the same grid).
- The eye looks (frames) are: open, wide, small, half, shut, glitch, happy, lid30, drowsy, sleepy, focus, strain, angry, sad, worried, bored, squint, suspicious, think, heart, heart2, star, star2, spiral.
  - Required: open, half, shut, in the eye sprites (both sides) AND in "eyes.frames". Any look you don't draw is replaced, following these fallbacks until a drawn one is found: wide -> open, small -> open, lid30 -> half, drowsy -> half, sleepy -> half, bored -> half, suspicious -> half, focus -> open, strain -> open, angry -> open, sad -> open, worried -> open, squint -> open, think -> open, happy -> shut, heart -> open, heart2 -> heart, star -> open, star2 -> star, spiral -> open, glitch -> open.
  - "eyes.frames.<look>" = {"pupil": "auto" | null, "box": [x0, y0, x1, y1], "boxR": [...] (optional, the right eye's own box), "back": "<eye frame to draw underneath>" (optional), "shift": [x, y] (optional, replaces the style's shift)}.
    "auto" shows the pupil in the size the user picked; null hides it (shut, happy, hearts, stars, spirals, and a blink band too thin for a pupil, such as half). "box" is where the pupil's anchor sits when Chip looks to the far left/top (x0, y0) and to the far right/bottom (x1, y1), in pixels of the eye sprite; looking straight ahead is the middle of the box. Smaller pupils are centred inside the box of the largest, so size L sets the limits.
  - "shift" is how far the whole eye moves (px) when Chip looks to the edge, for looks that have a pupil. A look without a pupil usually shifts more, e.g. [5, 3]. "converge": the pupils move this many px toward each other when the target is close or Chip is idle.
  - At all 9 gaze positions (left/centre/right x top/centre/bottom), with every pupil size and with converge applied, every pixel of the pupil must lie on the eye's drawn pixels or under the front layer's drawn pixels. Keep at least 8 px of eye around the pupil at rest.
- PUPIL SIZES (required, the user picks Small, Medium or Large in the dashboard, so draw all three): give the eye a pupil sprite (pupilL/pupilR in "eyes.sprites"), set "pupils": ["S", "M", "L"] and "pupilDefault": "M", and draw exactly three frames in that pupil sprite, named "S", "M" and "L".
  - All three are solid blobs of the same shape in the same colour, drawn on one shared grid and centred on the same anchor (the grid's centre), so switching size only grows or shrinks the pupil around the same point. Make them clearly different: with a grid of N px, use about N/3 for S, N*2/3 for M and the full N for L (for example 2, 4 and 6 px on a 6x6 grid). S must be visibly smaller than M, and M than L.
  - "box" is sized for L: if L fits inside the eye at every gaze position, S and M do too. Never leave out a size or a pupil sprite, or the user's size choice does nothing. Only looks with "pupil": null ignore the size.
- Mouth looks: neutral, flat, small, hmm, o, grin, happy, sad, frown, worried, yawn, whistle, asleep, dizzy, talkA, talkB. Required: neutral. Others fall back: grin -> happy, happy -> neutral, small -> neutral, asleep -> small, flat -> neutral, hmm -> flat, frown -> flat, sad -> frown, worried -> sad, dizzy -> frown, o -> neutral, talkA -> o, talkB -> neutral, whistle -> o, yawn -> o.

Where the art guide below and these rules differ (for example which eye looks you must draw), these rules win: the checker enforces them.

Art guide from Chip's designer:
# Making a Chip skin

A skin changes Chip's **art only**. Animation, timing and moods stay Chip's. You fill a few small slots; the dashboard checks the file and fixes what it can.

## The canvas
- Chip's face is a 320×180 pixel grid seen at 2× zoom on a 5.3" phone, 60–90 cm away. **1 pixel ≈ 0.65 mm.** Detail under 2 px disappears.
- The background is black. Night mode dims everything to about two thirds.
- Each slot is ASCII rows: one character per pixel, `.` = empty. Up to 8 colour keys per sprite.

## Slots and maximum sizes
| slot | size (px) | required | notes |
|---|---|---|---|
| eye | 40×48 per side | `open`, `shut` | right eye can be `{"mirror": "<left>"}` |
| pupil | 24×24 | 1 shape, sizes S/M/L | a solid blob, no detail inside |
| front | 40×48 | optional | lids + catchlight, drawn over the pupil |
| mouth | 28×14 | `neutral` | anchor is the top centre |
| faceBase | 128×96 | optional | behind the eyes: the character's whole head in its real shape (cowl, helmet, fur, hair, face) |
| faceTop | 128×26 | optional | ears, hair, hat; only the bottom 14 px show in close-up |
| headphones | 128×72 | optional | worn while music plays, in the character's style; left-right symmetric, anchor on the middle column |
| colours | 6 hex + accent | accent | accent lightness is clamped to 0.62–0.9 |

## Draw in this order
1. **faceBase**: the character's own head silhouette (pointed, square, long, spiky, masked: whatever it really is; never a default circle), 3–5 colours, bold readable shapes.
2. **eye open**: the character's own eye shape (lens, slit, visor half, round eye), up to 40×48 px. Keep its centre where Chip's eyes are.
3. **pupil**: dark on a bright eye (or bright on a dark eye), 8–16 px wide.
4. **eye shut**: a 2-px line across the eye at mid height.
5. **mouth neutral**, then extras (happy, o, sad) if you want them.
6. **faceTop**: keep it clear of the eyes.
7. **headphones** last, in the character's colours and materials.

Everything else (half blink, angry, sleepy and the other lidded looks) is generated from your open eye and the standard lid shapes. Missing frames fall back to the nearest drawn one.

## Pupils that read from a chair
- The pupil must be the **darkest or brightest thing in the eye**. Aim for 4.5:1 luminance contrast; 3:1 is the floor.
- Size it at **0.3–0.5 of the eye width**. Too small looks scared, too big looks blank.
- One solid blob. Rings and sparkles inside the pupil vanish at desk distance.
- Put the catchlight in **front**, not in the pupil: it stays still while the pupil moves.
- The pupil moves up to ±8 px. Leave at least 8 px of eye around it at rest.

## Contrast and colour
- Judge by **lightness, not hue**. Red on green can be invisible to colour-blind people.
- An eye on a skin-coloured faceBase needs a dark 1-px rim if the two are similar. The dashboard adds one below 3:1.
- Set `lid` to your faceBase colour so eyelids look like fur or skin, not black.

## Do
- Big, flat shapes; 2–4 colours per slot.
- Test at arm's length and in peripheral vision: you should still see where Chip looks.
- Keep the face centred, eyes at the same height.

## Don't
- No gradients, dithering on eyes, 1-px details or text.
- Don't cover the eyes or mouth with faceTop or faceBase details.
- Don't make the pupil the same lightness as the eye.
- Don't put anything you need to see above the top 14 px of faceTop.


Reference: how Chip's own headphones are drawn
This program draws Chip's pink pair; its comments teach the method. Reuse the method and geometry, but adapt
the shapes, materials and colour keys to my subject (don't copy the pink style). If you can run code, adapt it,
run it and emit the rows as the "headphones" sprite (one frame, anchor = [middle column, head-centre row]).
Numbers, in px from the head's centre:
- Eyes: anchors (-33, -7) and (33, -7), each up to 40x48 (x -53..-14 and 14..53, y -31..16). Never cover the
  eyes' inside; resting on their top edge is fine.
- Ear cups at eye height (y -15..1), reaching the head's edge on both sides: your faceBase/faceTop's
  outermost pixel at those rows (Chip has none, so its eyes: 50 px either side; its cups span x 51..63).
- Band: underside on the middle column at least 5 px above the head's highest pixel (faceTop, else faceBase).
  Chip's: underside y -33, top y -41, eyes from y -28.
- At least 3 colours (Chip's has 8). The user sets the ear-cup gap from -16 to 24 px (each cup moves that far
  out); fit the cups at gap 0.
The checker warns about covered eyes, cups that miss the ears, and fewer than 3 colours.
```js
//
// The method (works for any character: keep the geometry, change shapes, materials and colour keys):
// 1. X, Y = px from the head's centre (the anchor), y down. Draw the right half and mirror it with both(): the
//    pair is symmetric around column X = 0, which holds only the band (the ear-cup gap setting repeats or cuts it).
// 2. Band = the area between two ellipses (OUT, IN). depth() runs 0 (outer edge) .. 1 (inner edge) and picks
//    the colour, so stripes follow the curve: outline / sheen / main / accent stripe / main / outline.
// 3. Cushion under the band: inside IN, outside a smaller PAD ellipse, outlined, stitched every 4th px.
// 4. Ear cups = rounded boxes (inBox): shell (main colour), rim (accent, face side and bottom), cushion
//    against the face (dark, with a crease), highlight (sheen stripe, glint on the badge). Sliders join band and cups.
// 5. Shading: 3 tones per material (shadow / base / highlight), never one flat colour.
// 6. Outline: 1 px dark edge on every shape (edgeOf), 2 px where a curve steps diagonally so it never breaks.
const CX = 63, TOP = 42, BOTTOM = 10;  // anchor = the head's centre; rows run from y = -42 to +10
const W = 2 * CX + 1, H = TOP + BOTTOM + 1;
const g = Array.from({ length: H }, () => Array(W).fill("."));
const put = (X, Y, c) => { const x = CX + X, y = TOP + Y; if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
const at = (X, Y) => (g[TOP + Y] || [])[CX + X];
const both = (X, Y, c) => { put(-X, Y, c); put(X, Y, c); };  // X >= 0, mirrored to the left

// ---- 2. band: D outline, L sheen (top only), p pink, a accent stripe, p, D
const YC = -8, OUT = [64, 33.5], IN = [58.5, 28.5];
const ell = (X, Y, [a, b]) => Math.hypot(X / a, (Y - YC) / b);
const depth = (X, Y) => { const o = ell(X, Y, OUT), i = ell(X, Y, IN); return (1 - o) / ((1 - o) + (i - 1)); };  // 0 outer .. 1 inner
const BAND_END = -20;
for (let Y = -TOP; Y <= BAND_END; Y++) for (let X = 0; X <= CX; X++) {
  if (ell(X, Y, OUT) > 1 || ell(X, Y, IN) < 1) continue;
  const d = depth(X, Y);
  both(X, Y, d < 0.17 || d > 0.83 ? "D" : d < 0.36 ? (Y < -28 ? "L" : "p") : d > 0.5 && d < 0.66 && Y < -24 ? "a" : "p");
}

// ---- 3. cushion under the band: c fill, D outline (bottom and end column), k stitches
const PAD = [53.5, 24.5];
for (let Y = -TOP; Y <= -24; Y++) for (let X = 0; X <= 34; X++) {
  if (at(X, Y) !== "." || ell(X, Y, IN) >= 1 || ell(X, Y, PAD) < 1) continue;
  const edge = X === 34 || ell(X, Y + 1, PAD) < 1 && ell(X, Y, PAD) < 1.04;
  const mid = Math.abs(ell(X, Y, [56, 26.5]) - 1) < 0.022;
  both(X, Y, edge ? "D" : mid && X % 4 === 2 ? "k" : "c");
}
for (let Y = -TOP; Y <= -24; Y++) if (at(34, Y) === "c") both(34, Y, "D");

// ---- sliders: metal bars from the band's ends to the yokes, notched every other pixel
for (let Y = BAND_END - 1; Y <= -15; Y++) for (let X = 57; X <= 60; X++) {
  if (at(X, Y) === "p" || at(X, Y) === "L") continue;
  both(X, Y, X === 57 || X === 60 ? "D" : Y % 2 ? "m" : "M");
}
// yokes: a hinge plate on top of each cup
for (let X = 55; X <= 62; X++) { both(X, -14, X === 55 || X === 62 ? "D" : "m"); both(X, -13, X === 55 || X === 62 ? "D" : "M"); }

// ---- 4. ear cups: inBox = a box with rounded corners; edgeOf = a pixel next to the outside (the outline)
const CUP_T = -12, CUP_B = 10;
const inBox = (X, Y, x0, x1, t, b, rad) => {
  if (X < x0 || X > x1 || Y < t || Y > b) return false;
  const dx = X < x0 + rad ? x0 + rad - X : X > x1 - rad ? X - (x1 - rad) : 0;
  const dy = Y < t + rad ? t + rad - Y : Y > b - rad ? Y - (b - rad) : 0;
  return dx * dx + dy * dy <= rad * rad + 1;
};
const edgeOf = (f, X, Y) => !f(X - 1, Y) || !f(X + 1, Y) || !f(X, Y - 1) || !f(X, Y + 1);
const cushion = (X, Y) => inBox(X, Y, 51, 56, CUP_T + 2, CUP_B - 2, 2);
// cushion against the face: c fill, D outline, k crease
for (let X = 51; X <= 56; X++) for (let Y = CUP_T; Y <= CUP_B; Y++) {
  if (!cushion(X, Y)) continue;
  both(X, Y, edgeOf(cushion, X, Y) ? "D" : X === 53 && Y > CUP_T + 4 && Y < CUP_B - 4 ? "k" : "c");
}
const shell = (X, Y) => inBox(X, Y, 55, 63, CUP_T, CUP_B, 3);
// shell, over the cushion's outer edge: D outline, p pink, a rim, L sheen
for (let X = 55; X <= 63; X++) for (let Y = CUP_T; Y <= CUP_B; Y++) {
  if (!shell(X, Y)) continue;
  let c = edgeOf(shell, X, Y) ? "D" : "p";
  if (c === "p" && X === 56) c = "a";  // accent trim against the cushion
  else if (c === "p" && Y >= CUP_B - 2) c = "a";  // and along the bottom
  else if (c === "p" && X === 62 && Y > CUP_T + 2 && Y < CUP_B - 4) c = "L";  // sheen on the outer side
  both(X, Y, c);
}
// badge: a metal ring with an accent light and a glint, centred on the shell
const BX = 59, BY = -2;
for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
  if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
  both(BX + dx, BY + dy, Math.max(Math.abs(dx), Math.abs(dy)) === 2 ? "M" : "a");
}
both(BX, BY, "L"); both(BX - 1, BY - 1, "L");

const rows = g.map((r) => r.join(""));
const sprite = {
  keys: { p: "pink", D: "dark", L: "glove", a: "main", m: "lidEdge", M: "lidBottom", c: "keyGap", k: "lid" },
  anchor: [CX, TOP], glow: 0.3, frames: { on: rows },
};
console.log(rows.join("\n"));
```

Smallest valid example. It only shows the format: its square eyes and missing face are not a style to copy;
yours has the subject's own head, eyes and headphones:
```json
{
  "format": "chip-skin/1",
  "id": "example",
  "name": "Example",
  "author": "you",
  "accent": "#ee9358",
  "colors": {
    "snow": "#f4f4ff"
  },
  "sprites": {
    "eyeL": {
      "keys": {
        "#": "main"
      },
      "anchor": [
        6,
        7
      ],
      "glow": 0.5,
      "frames": {
        "open": ["############", "############", "############", "############", "############", "############", "############", "############", "############", "############", "############", "############", "############", "############"],
        "half": ["............", "............", "............", "............", "............", "............", "############", "############", "############", "############", "############", "############", "############", "############"],
        "shut": ["............", "............", "............", "............", "............", "............", "############", "############", "............", "............", "............", "............", "............", "............"]
      }
    },
    "eyeR": {
      "mirror": "eyeL"
    },
    "pupil": {
      "keys": {
        "o": "pupil"
      },
      "anchor": [
        3,
        3
      ],
      "frames": {
        "S": ["......", "......", "..oo..", "..oo..", "......", "......"],
        "M": ["......", ".oooo.", ".oooo.", ".oooo.", ".oooo.", "......"],
        "L": ["oooooo", "oooooo", "oooooo", "oooooo", "oooooo", "oooooo"]
      }
    },
    "mouth": {
      "keys": {
        "#": "snow"
      },
      "anchor": [
        4,
        0
      ],
      "frames": {
        "neutral": ["########", "########"]
      }
    }
  },
  "eyes": {
    "label": "Example",
    "blurb": "Two square eyes and a small mouth.",
    "sprites": {
      "eyeL": "eyeL",
      "eyeR": "eyeR",
      "pupilL": "pupil",
      "pupilR": "pupil"
    },
    "shift": [
      2,
      1
    ],
    "converge": 1,
    "pupils": ["S", "M", "L"],
    "pupilDefault": "M",
    "frames": {
      "open": {
        "pupil": "auto",
        "box": [
          4,
          4,
          7,
          9
        ]
      },
      "half": {
        "pupil": "auto",
        "box": [
          4,
          9,
          7,
          10
        ]
      },
      "shut": {
        "pupil": null,
        "shift": [
          5,
          3
        ]
      }
    }
  },
  "mouth": "mouth"
}
```
