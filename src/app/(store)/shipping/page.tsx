import { policyMetadata } from "@/lib/seo";
import PolicyBody from "@/components/store/policy-body";

export const generateMetadata = () => policyMetadata("shipping");

export default function Page() {
  return <PolicyBody page="shipping" />;
}
