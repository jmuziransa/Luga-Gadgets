import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="document">
      <h1>Page not found</h1>
      <p>
        That page doesn’t exist. <Link href="/">Home</Link> · <Link href="/shop">Shop</Link> · <Link href="/contact">Contact us</Link>
      </p>
    </main>
  );
}
