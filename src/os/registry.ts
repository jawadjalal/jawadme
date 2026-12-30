// Every program on the machine: what it is called, how big it opens, and the address it answers to.

export type AppId =
  | "finder" | "notes" | "photos" | "compass" | "studio" | "messages" | "calendar" | "claude" | "figma" | "blender" | "tools" | "booth" | "settings" | "trash"
  | "mail" | "resume" | "preview" | "reader" | "about" | "alert";

type App = { name: string; w: number; h: number; path?: string; dx?: number; many?: boolean; fixed?: boolean; top?: number; mid?: boolean; line: string };

export const APPS: Record<AppId, App> = {
  finder: { name: "Finder", w: 900, h: 560, line: "Everything I’ve made, in folders" },
  notes: { name: "Notes", w: 900, h: 660, path: "/about", line: "Who I am, and how I got here" },
  photos: { name: "Photos", w: 960, h: 600, path: "/work", line: "The work, all on one wall" },
  studio: { name: "Roblox Studio", w: 1080, h: 622, path: "/games", line: "My games and the 3D work we did at Bevel" },
  compass: { name: "Compass", w: 940, h: 600, line: "Sites I’ve designed and built" },
  messages: { name: "Messages", w: 720, h: 520, line: "Ask me something" },
  mail: { name: "Mail", w: 640, h: 560, path: "/message", line: "Send me a message" },
  calendar: { name: "Calendar", w: 1060, h: 612, path: "/contact", line: "Book 15 minutes with me" },
  claude: { name: "Claude Code", w: 720, h: 460, line: "Type at it" },
  figma: { name: "Figma", w: 1060, h: 640, line: "I don’t use it any more" },
  blender: { name: "Blender", w: 1080, h: 680, line: "Model something" },
  tools: { name: "Toolbox", w: 820, h: 648, line: "Everything I work with" },
  booth: { name: "Booth", w: 640, h: 520, line: "See yourself in ink" },
  settings: { name: "Settings", w: 574, h: 470, line: "Time of day, weather, the dock" },
  trash: { name: "Trash", w: 640, h: 340, line: "Old versions of this website" },
  resume: { name: "Resume", w: 800, h: 660, path: "/resume", line: "My resume, to read or download" },
  preview: { name: "Preview", w: 780, h: 600, many: true, line: "" },
  reader: { name: "Reader", w: 820, h: 600, line: "" },
  about: { name: "About This Mac", w: 300, h: 430, fixed: true, line: "" },
  alert: { name: "Jawad", w: 376, h: 432, fixed: true, mid: true, line: "" },
};

/** The dock, left to right. A gap is a drawn line. */
export const DOCK: (AppId | "|")[] = ["finder", "notes", "photos", "studio", "compass", "messages", "mail", "calendar", "|", "claude", "figma", "blender", "tools", "booth", "settings"];

export const icon = (a: AppId) => a === "studio" ? "/os/icons/studio.svg" : `/os/icons/${a === "preview" ? "photos" : a === "reader" || a === "resume" ? "paper" : a === "about" || a === "alert" ? "finder" : a}.webp`;
export const isApp = (s: string): s is AppId => s in APPS;
