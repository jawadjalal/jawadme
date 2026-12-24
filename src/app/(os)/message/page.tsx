import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/message");
export const revalidate = 1800;

export default function Message() {
  return <Screen path="/message" />;
}
