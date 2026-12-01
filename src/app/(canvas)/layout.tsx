import { tight } from "../fonts";
import "@/components/room/room.css";

// The home page brings its own chrome: the room and its bottom tab bar.

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <div className={tight.variable}>{children}</div>;
}
