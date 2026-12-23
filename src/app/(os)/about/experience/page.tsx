import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/about/experience");
export const revalidate = 1800;

export default function AboutExperience() {
  return <Screen path="/about/experience" />;
}
