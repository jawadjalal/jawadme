import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/about/answers");
export const revalidate = 1800;

export default function AboutAnswers() {
  return <Screen path="/about/answers" />;
}
