import { policyMetadata } from "@/lib/seo";
import PolicyBody from "@/components/store/policy-body";

export const generateMetadata = () => policyMetadata("privacy");

export default function Page() {
  return <PolicyBody page="privacy" />;
}
