import Hero from "@/components/store/hero";
import Listing from "@/components/store/listing";

export default function Page() {
  return (
    <>
      <Hero />
      <Listing page="home" />
    </>
  );
}
