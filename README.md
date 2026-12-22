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
| The words on the home page and /about, the examples in the ask, how the call goes, which work is on the ring | `src/content/jj.ts` |
| The booking link, everywhere | `src/content/booking.json` |
| The look: ink, type, spacing | `src/styles/jj.css` (home, bar, footer), `src/styles/ink-pages.css` (every other page) |
| The CV, the blog and the JSON-LD facts | `src/lib/profile.ts`, `src/lib/posts.tsx`, `src/lib/seo.tsx` |
| The ads and the projects | `src/content/ads.ts`, `src/content/work.ts`, `src/lib/design.ts` |

## The pieces with behaviour (`src/components/jj`)

- **`Ask.tsx`**: the sentence you finish. What you type goes to cal.com as the note on the booking (`?notes=`), and the
  next free slot under the button is read from his calendar every half hour (`src/components/felt/booking.ts`).
- **`Tea.tsx`**: how the call goes, as a mug that empties.
- **`Ring.tsx`**: the work on a closed ring you stand inside. Placed on the server, so it stands without scripts.
- **`Pigeon.tsx`**: walks away from you.

## House style

No em dashes. A comma, a full stop or a colon does the job.
