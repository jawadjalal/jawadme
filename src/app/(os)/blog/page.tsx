import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/blog");
export const revalidate = 1800;

export default function Blog() {
  return <Screen path="/blog" />;
}
