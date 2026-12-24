import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/ambitious");
// the weather and the free slots are read again every half hour
export const revalidate = 1800;

export default function Ambitious() {
  return <Screen path="/ambitious" />;
}
