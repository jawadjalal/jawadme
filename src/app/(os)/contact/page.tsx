import { pageMeta, Screen } from "@/os/route";

export const metadata = pageMeta("/contact");
// the weather and the free slots are read again every half hour
export const revalidate = 1800;

export default function Contact() {
  return <Screen path="/contact" />;
}
