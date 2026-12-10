import { tight } from "../fonts";

// /cal keeps Inter Tight through this variable; the home page and /ambitious bring their own frame.

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <div className={tight.variable}>{children}</div>;
}
