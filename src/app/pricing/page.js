
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function PricingPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          window.location.href = "/login";
          return;
        }

        const response = await fetch(`${API_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          sessionStorage.removeItem("accessToken");
          window.location.href = "/login";
          return;
        }

        const currentUser = data.user || data;

        if (!["student", "tutor"].includes(currentUser.role)) {
          setError("Only students and tutors can purchase a Pro plan.");
          setLoading(false);
          return;
        }

        setUser(currentUser);
      } catch (err) {
        setError("Unable to load your account. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const handleUpgrade = async () => {
    try {
      setUpgrading(true);
      setError("");

      const token = sessionStorage.getItem("accessToken");

      const response = await fetch(
        `${API_URL}/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to start checkout.");
      }

      if (!data.checkoutUrl) {
        throw new Error("Checkout URL not received.");
      }

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err.message);
      setUpgrading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF6F6]">
        <p className="font-medium text-[#7B1E34]">
          Loading your pricing plan...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF6F6] px-5">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="mb-5 text-red-600">
            {error || "Please login to continue."}
          </p>
          <Link
            href="/login"
            className="rounded-lg bg-[#7B1E34] px-6 py-3 font-semibold text-white"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  const isStudent = user.role === "student";
  const isPro = user.plan?.toLowerCase() === "pro";

  const planName = isStudent ? "Student Pro" : "Tutor Pro";
  const price = isStudent ? 10 : 15;

  return (
    <main className="min-h-screen bg-[#FAF6F6] px-5 py-16">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold tracking-wider text-[#7B1E34]">
            MENTORLAGBE MEMBERSHIP
          </p>

          <h1 className="mb-4 text-4xl font-bold text-gray-900">
            Choose Your Plan
          </h1>

          <p className="text-gray-600">
            Hello, {user.name}! Explore your membership benefits.
          </p>
        </div>

        <div className="mx-auto max-w-xl rounded-2xl border border-pink-200 bg-white p-8 shadow-md">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {planName}
            </h2>

            <span className="rounded-full bg-pink-100 px-4 py-1 text-sm font-semibold capitalize text-[#7B1E34]">
              {user.role}
            </span>
          </div>

          <div className="mb-6">
            <span className="text-5xl font-bold text-[#7B1E34]">
              ${price}
            </span>
            <span className="ml-2 text-gray-500">
              one-time payment
            </span>
          </div>

          <div className="mb-8 rounded-xl bg-[#FAF6F6] p-5">
            <h3 className="mb-4 font-semibold text-gray-900">
              Your Pro Benefits
            </h3>

            <ul className="space-y-3 text-gray-700">
              {isStudent ? (
                <>
                  <li>✓ Unlimited tuition bookmarks</li>
                  <li>✓ Save your favorite tuition posts</li>
                  <li>✓ Explore more learning opportunities</li>
                </>
              ) : (
                <>
                  <li>✓ Unlimited tuition posts</li>
                  <li>✓ Reach more potential students</li>
                  <li>✓ Create more teaching opportunities</li>
                </>
              )}
            </ul>
          </div>

          <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-4">
            <span className="text-gray-600">Current Plan</span>
            <span className="font-bold capitalize text-gray-900">
              {user.plan || "Free"}
            </span>
          </div>

          {isPro ? (
            <div className="rounded-lg bg-green-50 px-5 py-3 text-center font-semibold text-green-700">
              ✓ You already have the Pro plan
            </div>
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="w-full rounded-lg bg-[#7B1E34] px-5 py-3 font-semibold text-white transition hover:bg-[#64172A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {upgrading
                ? "Redirecting to Stripe..."
                : `Upgrade to ${planName} — $${price}`}
            </button>
          )}

          {error && (
            <p className="mt-4 text-center text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="mt-10 text-center">
          <Link
            href={`/dashboard/${user.role}`}
            className="font-medium text-[#7B1E34] hover:underline"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

