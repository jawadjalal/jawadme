// Every program on the machine: what it is called, how big it opens, and the address it answers to.

export type AppId =
  | "finder" | "notes" | "photos" | "compass" | "messages" | "calendar" | "claude" | "figma" | "blender" | "tools" | "booth" | "settings" | "trash"
  | "preview" | "reader" | "about" | "alert";

type App = { name: string; w: number; h: number; path?: string; dx?: number; many?: boolean; fixed?: boolean; top?: number; line: string };

export const APPS: Record<AppId, App> = {
  finder: { name: "Finder", w: 860, h: 520, line: "Everything I've made, in folders" },
  notes: { name: "Notes", w: 820, h: 560, path: "/about", line: "Who I am, and how I got here" },
  photos: { name: "Photos", w: 960, h: 600, path: "/work", line: "The work, all on one wall" },
  compass: { name: "Compass", w: 940, h: 600, line: "Sites I've designed and built" },
  messages: { name: "Messages", w: 720, h: 520, line: "Ask me something" },
  calendar: { name: "Calendar", w: 930, h: 540, path: "/contact", line: "Book 15 minutes with me" },
  claude: { name: "Claude Code", w: 720, h: 460, line: "Type at it" },
  figma: { name: "Figma", w: 980, h: 600, line: "Where the screens get drawn" },
  blender: { name: "Blender", w: 860, h: 560, line: "Three things to spin round" },
  tools: { name: "Toolbox", w: 690, h: 588, line: "Everything I work with" },
  booth: { name: "Booth", w: 640, h: 520, line: "See yourself in ink" },
  settings: { name: "Settings", w: 574, h: 470, line: "Time of day, weather, the dock" },
  trash: { name: "Trash", w: 640, h: 340, line: "Old versions of this website" },
  preview: { name: "Preview", w: 780, h: 600, many: true, line: "" },
  reader: { name: "Reader", w: 820, h: 600, line: "" },
  about: { name: "About This Mac", w: 300, h: 430, fixed: true, line: "" },
  alert: { name: "Jawad", w: 330, h: 306, fixed: true, top: 24, line: "" },
};

/** The dock, left to right. A gap is a drawn line. */
export const DOCK: (AppId | "|")[] = ["finder", "notes", "photos", "compass", "messages", "calendar", "|", "claude", "figma", "blender", "tools", "booth", "settings"];

export const icon = (a: AppId) => `/os/icons/${a === "preview" ? "photos" : a === "reader" ? "paper" : a === "about" || a === "alert" ? "finder" : a}.webp`;
export const isApp = (s: string): s is AppId => s in APPS;
