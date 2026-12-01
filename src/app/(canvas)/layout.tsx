import { GeistMono } from "geist/font/mono";
import { geist } from "../fonts";
import "@/components/room/room.css";

// The home page's own chrome: none. The room fills the screen and the composer is the navigation.

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${geist.variable} ${GeistMono.variable}`}>{children}</div>;
}
