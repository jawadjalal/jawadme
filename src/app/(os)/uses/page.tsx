import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/uses");
// the weather and the free slots are read again every half hour
export const revalidate = 1800;

export default function Uses() {
  return <Screen path="/uses" />;
}
