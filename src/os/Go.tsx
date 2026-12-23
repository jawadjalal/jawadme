// Something that opens on this machine and also has an address. A click opens it here; a middle click, a long press, a
// copied link and a search engine all get the address.

import type { ReactNode, Ref } from "react";

type Props = { to?: string; go: () => void; className?: string; children: ReactNode; ref?: Ref<never>; style?: React.CSSProperties; title?: string; "aria-label"?: string; "aria-current"?: true | "page"; "data-app"?: string; "data-up"?: boolean; "data-on"?: boolean };

export function Go({ to, go, className = "", ref, ...p }: Props) {
  if (!to) return <button className={className || undefined} ref={ref as Ref<HTMLButtonElement>} onClick={go} {...p} />;
  return <a className={`as ${className}`.trim()} ref={ref as Ref<HTMLAnchorElement>} href={to} draggable={false} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(); }} {...p} />;
}
