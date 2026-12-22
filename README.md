# jawadjalal.com

Personal site. Next.js 15, React 19, Tailwind 3, TypeScript.

## Running it

```bash
npm install
npm run dev
```

## Where things are

| You want to change | Edit |
|---|---|
| The words on the home page and /about, what he says when you pull his hair, which work is on the ring | `src/content/jj.ts` |
| The look: ink, type, spacing | `src/styles/jj.css` (home, bar, footer), `src/styles/ink-pages.css` (every other page) |
| The CV, the blog and the JSON-LD facts | `src/lib/profile.ts`, `src/lib/posts.tsx`, `src/lib/seo.tsx` |
| The ads and the projects | `src/content/ads.ts`, `src/content/work.ts`, `src/lib/design.ts` |

## The pieces with behaviour (`src/components/jj`)

- **`Face.tsx`** and **`face.glsl.ts`**: his ink portrait, bent live in a shader. He looks at the pointer, blinks, and
  dozes between midnight and 7 in London. The layers in `public/me` are cut from `public/design/jawad-ink.webp` by
  `python3 scripts/face.py`; run it again if the portrait changes. Without WebGL the still stays.
- **`Ring.tsx`**: the work on a closed ring you stand inside. Placed on the server, so it stands without scripts.
- **`Year.tsx`**: one curl per day in `src/content/github-contributions.json`, which each build refreshes.
- **`Pigeon.tsx`**: walks away from you.

## House style

No em dashes. A comma, a full stop or a colon does the job.
