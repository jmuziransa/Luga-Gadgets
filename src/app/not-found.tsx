import Link from "next/link";

export default function NotFound() {
  return (
    <main className="document">
      <h1>Page not found</h1>
      <p>
        That page doesn’t exist. <Link href="/shop">Browse the shop</Link>
      </p>
    </main>
  );
}
