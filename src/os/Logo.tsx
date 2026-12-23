// The real thing, not a drawing of it: a company's own mark on a square tile (art/logos). The icons in the dock are drawn;
// wherever a page names a tool, a client or a place to find me, it is this.

export const Logo = ({ id, s = 40 }: { id: string; s?: number }) => <img className="logo" src={`/os/logos/${id}.webp`} alt="" width={s} height={s} draggable={false} />;
