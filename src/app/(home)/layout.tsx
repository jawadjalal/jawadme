import { geist } from "../fonts";
import "@/components/v4/v4.css";

// The home page's own chrome: one face (Geist), no dock, nothing between the
// visitor and the work.

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <div className={geist.variable}>{children}</div>;
}
