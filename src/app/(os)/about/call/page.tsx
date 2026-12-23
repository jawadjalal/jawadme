import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/about/call");
export const revalidate = 1800;

export default function AboutCall() {
  return <Screen path="/about/call" />;
}
