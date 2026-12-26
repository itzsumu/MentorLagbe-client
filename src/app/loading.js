
export default function Loading() {
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-8 h-9 w-64 rounded-lg bg-gray-200" />
        <div className="mb-6 h-12 w-full rounded-lg bg-gray-200" />

        <div className="mb-8 flex flex-wrap gap-4">
          <div className="h-11 w-40 rounded-lg bg-gray-200" />
          <div className="h-11 w-40 rounded-lg bg-gray-200" />
          <div className="h-11 w-40 rounded-lg bg-gray-200" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-xl border border-gray-200"
            >
              <div className="h-48 w-full bg-gray-200" />
              <div className="space-y-4 p-5">
                <div className="h-6 w-3/4 rounded bg-gray-200" />
                <div className="h-4 w-1/2 rounded bg-gray-200" />
                <div className="h-4 w-full rounded bg-gray-200" />
                <div className="h-10 w-full rounded-lg bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

