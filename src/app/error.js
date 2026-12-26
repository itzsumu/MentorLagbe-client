
"use client";

export default function Error({ error, reset }) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg text-center">
        <h1 className="mb-4 text-4xl font-bold text-[#7B1E34]">
          Something Went Wrong!
        </h1>

        <p className="mb-6 text-gray-500">
          Sorry, an unexpected error occurred.
          Please try again.
        </p>

        <button
          onClick={() => reset()}
          className="rounded-lg bg-[#7B1E34] px-6 py-3 font-medium text-white transition hover:opacity-90"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}

