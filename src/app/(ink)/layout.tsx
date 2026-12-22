import { Nav } from "@/components/jj/Nav";
import { inter } from "@/components/jj/font";
import "@/styles/jj.css";
import "@/styles/ink-pages.css";

// The pages that share the home page's ink look but not its frame: /work, /about, /contact. The bar floats on top; each page
// brings the rest. (The case pages under /work/[slug] and /w keep the older chrome.)

export default function InkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={"jj " + inter.variable}>
      <Nav />
      {children}
    </div>
  );
}
