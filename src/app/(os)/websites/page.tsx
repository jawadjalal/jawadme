import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/websites");
export const revalidate = 1800;

export default function Websites() {
  return <Screen path="/websites" />;
}
