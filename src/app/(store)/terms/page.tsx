import { policyMetadata } from "@/lib/seo";
import PolicyBody from "@/components/store/policy-body";

export const generateMetadata = () => policyMetadata("terms");

export default function Page() {
  return <PolicyBody page="terms" />;
}
