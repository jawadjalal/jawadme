import { tight } from "../fonts";
import "@/components/room/room.css";

// The home page's own chrome: none. The room fills the screen and a tab bar moves between rooms.

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <div className={tight.variable}>{children}</div>;
}
