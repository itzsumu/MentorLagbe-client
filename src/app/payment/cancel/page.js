"use client";

import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mb-5 text-6xl">❌</div>

        <h1 className="mb-3 text-3xl font-bold text-gray-900">
          Payment Cancelled
        </h1>

        <p className="mb-6 text-gray-600">
          Your payment was not completed. No Pro membership has been activated.
          You can try upgrading again whenever you are ready.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/pricing"
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Try Again
          </Link>

          <Link
            href="/"
            className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-800 hover:bg-gray-300"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
