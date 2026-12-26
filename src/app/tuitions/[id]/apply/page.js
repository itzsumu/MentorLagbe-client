
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

function ApplyTuitionContent() {
  const params = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [tuition, setTuition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [studentPhone, setStudentPhone] = useState("");
  const [preferredSchedule, setPreferredSchedule] = useState("");
  const [studentNote, setStudentNote] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const id = params.id;

  useEffect(() => {
    const fetchTuition = async () => {
      try {
        const response = await fetch(`${API_URL}/tuitions/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Tuition not found.");
        }

        setTuition(data.tuition);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchTuition();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!session?.user) {
      router.push("/login");
      return;
    }

    if (session.user.role !== "student") {
      setError("Only student accounts can apply for tuition.");
      return;
    }

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      setError("Authentication token not found. Please login again.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/applications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tuitionId: id,
          studentPhone,
          preferredSchedule,
          studentNote,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to submit application.");
      }

      setSuccess("Your application has been submitted successfully!");

      setStudentPhone("");
      setPreferredSchedule("");
      setStudentNote("");

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading application form...</p>
      </main>
    );
  }

  if (!tuition) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Tuition Not Found
        </h2>
        <Link href="/tuitions" className="mt-5 text-emerald-700">
          Back to Tuitions
        </Link>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Login Required
        </h2>
        <p className="mt-3 text-gray-600">
          Please login with your student account to apply.
        </p>
        <Link
          href="/login"
          className="mt-6 rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white"
        >
          Login Now
        </Link>
      </main>
    );
  }

  if (session.user.role !== "student") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900">
          Student Access Only
        </h2>
        <p className="mt-3 text-gray-600">
          Only students can submit tuition applications.
        </p>
        <Link
          href="/tuitions"
          className="mt-6 rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white"
        >
          Browse Tuitions
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">

        <Link
          href={`/tuitions/${id}`}
          className="text-sm font-medium text-emerald-700 hover:text-emerald-900"
        >
          ← Back to Tuition Details
        </Link>

        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-7 shadow-sm md:p-10">

          <div className="mb-8">
            <p className="font-semibold text-emerald-700">
              TUITION APPLICATION
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Apply for Tuition
            </h1>

            <p className="mt-3 text-gray-600">
              Complete the form below to submit your application.
            </p>
          </div>

          {/* Tuition Summary */}
          <div className="mb-8 rounded-xl bg-emerald-50 p-5">
            <h2 className="text-lg font-bold text-emerald-900">
              {tuition.title}
            </h2>

            <div className="mt-3 space-y-2 text-sm text-gray-600">
              <p>Subject: {tuition.subject}</p>
              <p>Class: {tuition.classLevel}</p>
              <p>Location: {tuition.location || "Not specified"}</p>
              <p className="font-semibold text-emerald-800">
                Monthly Fee: ৳{tuition.monthlyFee}
              </p>
            </div>
          </div>

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Student Name
              </label>

              <input
                type="text"
                value={session.user.name || ""}
                readOnly
                className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Student Email
              </label>

              <input
                type="email"
                value={session.user.email || ""}
                readOnly
                className="w-full rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Phone Number *
              </label>

              <input
                type="tel"
                required
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value)}
                placeholder="Enter your phone number"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Preferred Schedule *
              </label>

              <input
                type="text"
                required
                value={preferredSchedule}
                onChange={(e) => setPreferredSchedule(e.target.value)}
                placeholder="Example: Saturday, Monday & Wednesday, 5 PM"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-700">
                Additional Note
              </label>

              <textarea
                rows="4"
                value={studentNote}
                onChange={(e) => setStudentNote(e.target.value)}
                placeholder="Tell the tutor anything important..."
                className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                {success}
                <Link
                  href="/dashboard/student"
                  className="mt-2 block font-semibold underline"
                >
                  Go to My Dashboard →
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-emerald-800 px-6 py-3.5 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Application →"}
            </button>

          </form>
        </div>
      </div>
    </main>
  );
}

export default function ApplyTuitionPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          Loading application form...
        </main>
      }
    >
      <ApplyTuitionContent />
    </Suspense>
  );
}
