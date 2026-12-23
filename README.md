# jawadjalal.com

Personal site. Next.js 15, React 19, Tailwind 3, TypeScript.

## Running it

```bash
npm install
npm run dev
```

## What it is

A Mac, drawn in ink. Every address (`/`, `/about`, `/work`, `/contact`, `/ambitious`, `/w/<piece>`) sends down the same
desktop with a different window open, and the address bar follows whichever window is in front.

| You want to change | Edit |
|---|---|
| The words, the tools, the sites, the jobs | `src/os/content.ts` |
| What is in each folder on the desktop | `FILES` and `FOLDERS` in `src/os/content.ts` |
| The sticky notes | `SLIPS` in `src/os/Icons.tsx` |
| What the agents lay out in Figma | `MATES` in `src/os/apps/Figma.tsx` |
| The notes about me | `src/os/apps/Notes.tsx` |
| What Messages can answer | `ANSWERS` in `src/os/apps/Messages.tsx` |
| The dock, and how big each window opens | `src/os/registry.ts` |
| The booking link, everywhere | `src/content/booking.json` |
| The ads and the pictures | `src/content/ads.ts`, `src/lib/design.ts` |
| The blog and the JSON-LD facts | `src/lib/posts.tsx`, `src/lib/profile.ts`, `src/lib/seo.tsx` |

## How it works (`src/os`)

- **`store.ts`**: the window manager, one small store. Dragging writes to the DOM and commits here when you let go.
- **`Dock.tsx`**: the swelling dock. **`genie.ts`**: a window going into it, as ruled paper.
- **`Wallpaper.tsx`, `sun.ts`**: London, with the sun where it is right now. When it sets there it is night here.
- **`early.ts`, `fit.ts`**: the two scripts that travel in the page. They pick day or night, ask for the wallpaper, put
  the first window in its place and draw London in line by line, all before React arrives. Nothing on the first screen
  waits for it. The order of the lines is in `public/os/wall/*-when.avif`: how far into the drawing the pen reaches each point.
- **`Grip.tsx`**: the sun, which you can drag down.
- **`Phone.tsx`**: the same programs, one at a time, under 760px.
- **`Os.tsx`**: what the server sends: the free slots from Cal.com and the weather from Open-Meteo, every half hour.
- **`apps/`**: one file per program.

## Redrawing it (`art`)

`art/wallpaper` models London in Blender and draws it with a pen engine (which also writes down the order it drew in), `art/icons` does the icons and `art/chrome` the
window edges. `art/export.py` writes the files the site serves, `art/peek.py` what sticks out of the folders. `art/og/og.cjs` takes the share pictures and lays them on the laptop.
They need Python with `bpy`, `numba`, `opencv-python-headless`, `scipy`, `shapely` and `pillow`.

## House style

[`docs/taste.md`](docs/taste.md) is the list to check a screen against.

No em dashes. A comma, a full stop or a colon does the job.
