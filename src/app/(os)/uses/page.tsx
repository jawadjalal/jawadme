import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/uses");
export const revalidate = 1800;

export default function Uses() {
  return <Screen path="/uses" />;
}
