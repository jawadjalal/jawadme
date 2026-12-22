import { Nav } from "@/components/jj/Nav";
import { Footer, jjClass } from "@/components/jj/Shell";
import "@/styles/jj.css";
import "@/styles/ink-pages.css";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={jjClass}>
      <Nav />
      {children}
      <Footer />
    </div>
  );
}
