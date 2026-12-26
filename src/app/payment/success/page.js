"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function PaymentSuccessPage() {
  const [status, setStatus] = useState("checking");

  const checkPlan = async () => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      setStatus("pending");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      const user = data.user || data;

      if (user.plan === "pro") {
        setStatus("success");
      } else {
        setStatus("pending");
      }
    } catch {
      setStatus("pending");
    }
  };

  useEffect(() => {
    checkPlan();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mb-5 text-6xl">
          {status === "success" ? "🎉" : "⏳"}
        </div>

        <h1 className="mb-3 text-3xl font-bold text-gray-900">
          {status === "success"
            ? "Payment Successful!"
            : "Payment Received"}
        </h1>

        <p className="mb-6 text-gray-600">
          {status === "success"
            ? "Congratulations! Your Pro membership is now active."
            : "Your payment is being processed. Your Pro membership will activate automatically after payment confirmation."}
        </p>

        {status === "pending" && (
          <button
            onClick={checkPlan}
            className="mb-4 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Check Membership Status
          </button>
        )}

        <div>
          <Link
            href="/dashboard"
            className="inline-block rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-700"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
