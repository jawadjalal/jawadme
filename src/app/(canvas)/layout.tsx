import { tight } from "../fonts";
import "@/components/file/file.css";

// The home page brings its own chrome: the design file's panels and bottom bar.

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <div className={tight.variable}>{children}</div>;
}
