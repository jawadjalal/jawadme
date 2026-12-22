import { Nav } from "@/components/jj/Nav";
import { jjClass } from "@/components/jj/Shell";
import "@/styles/jj.css";
import "@/styles/ink-pages.css";

// Every page but the home page: the bar floats on top, each page brings the rest.

export default function InkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={jjClass}>
      <Nav />
      {children}
    </div>
  );
}
