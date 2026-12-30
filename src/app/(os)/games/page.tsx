import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/games");
export const revalidate = 1800;

export default function Games() {
  return <Screen path="/games" />;
}
