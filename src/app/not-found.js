
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <h1 className="mb-3 text-8xl font-bold text-[#7B1E34]">
          404
        </h1>

        <h2 className="mb-3 text-2xl font-semibold">
          Page Not Found
        </h2>

        <p className="mb-8 text-gray-500">
          Sorry! The page you are looking for doesn't exist
          or may have been moved.
        </p>

        <Link
          href="/"
          className="inline-block rounded-lg bg-[#7B1E34] px-6 py-3 font-medium text-white transition hover:opacity-90"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}

