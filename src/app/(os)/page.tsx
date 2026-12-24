import { ENTITY } from "@/lib/facts";
import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/");
// the weather and the free slots are read again every half hour
export const revalidate = 1800;

export default function Home() {
  // the first screen is a question and some icons; this is who is asking, for screen readers and anything that only reads
  return (
    <>
      <p className="sr">{ENTITY}</p>
      <Screen path="/" />
    </>
  );
}
