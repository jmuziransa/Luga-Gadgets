export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid animate-pulse gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="h-32 rounded-2xl bg-white" />
      ))}
    </div>
  );
}
