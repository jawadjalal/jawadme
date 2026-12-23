import { fileById } from "./content";
import type { Shape } from "./fit";
import { APPS, type AppId } from "./registry";

/** How big a program opens. A picture gets a window its own shape, with room for the bar and the caption. */
export function shape(app: AppId, arg?: string, pic?: { w: number; h: number }): Shape {
  const p = app === "preview" ? fileById(arg) ?? pic : undefined;
  if (!p) return APPS[app];
  const r = p.w / p.h, w = Math.max(400, Math.min(860, 540 * r));
  return { ...APPS.preview, w: Math.round(w + 40), h: Math.round(Math.min(540, w / r) + 126) };
}
