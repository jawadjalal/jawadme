import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/film");
export const revalidate = 1800;

export default function Film() {
  return <Screen path="/film" />;
}
