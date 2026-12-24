// Something that opens on this machine and also has an address. A click opens it here; a middle click, a long press, a
// copied link and a search engine all get the address.

import type { HTMLAttributes, Ref } from "react";

type Props = HTMLAttributes<HTMLElement> & { to?: string; go: () => void; ref?: Ref<never> };

export function Go({ to, go, className = "", ref, ...p }: Props) {
  if (!to) return <button type="button" className={className || undefined} ref={ref as Ref<HTMLButtonElement>} onClick={go} {...p} />;
  return <a className={`as ${className}`.trim()} ref={ref as Ref<HTMLAnchorElement>} href={to} draggable={false} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(); }} {...p} />;
}
