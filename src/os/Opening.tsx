// The sheet of paper over the drawing, and the pencil that takes it away. early.ts moves them, before React is here.

export const Opening = () => (
  <div className="boot" suppressHydrationWarning>
    <canvas suppressHydrationWarning />
    <svg suppressHydrationWarning width="190" height="190" viewBox="0 0 190 190" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M2 188 14 150 40 176z" /><path d="M2 188l5-15 9 9z" fill="var(--ink)" /><path d="M14 150 146 18l26 26L40 176c-3-6-7-7-10-6 0-4-2-8-7-8 1-5-3-9-9-12z" /><path d="M23 162 155 27M30 170 163 35" /><path d="M146 18l9-9c5-5 11-5 16 0l10 10c5 5 5 11 0 16l-9 9z" fill="var(--ink)" />
    </svg>
  </div>
);
