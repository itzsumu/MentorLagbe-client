
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

function TuitionDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [tuition, setTuition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [application, setApplication] = useState(null);
  const [checkingApplication, setCheckingApplication] = useState(false);
  const [applicationError, setApplicationError] = useState("");

  const user = session?.user;

  // Fetch Tuition Details
  useEffect(() => {
    const fetchTuition = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/tuitions/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Tuition not found.");
        }

        setTuition(data.tuition);
      } catch (err) {
        setError(err.message || "Failed to load tuition details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchTuition();
  }, [id]);

  // Check whether the logged-in student has already applied
  useEffect(() => {
    const checkApplication = async () => {
      if (sessionLoading || !user || user.role !== "student") {
        setApplication(null);
        return;
      }

      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        setApplicationError("Please login again to check your application status.");
        return;
      }

      try {
        setCheckingApplication(true);
        setApplicationError("");

        const response = await fetch(
          `${API_URL}/applications/my-applications`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to check application status.");
        }

        const applications = data.applications || [];

        const existingApplication = applications.find((app) => {
          const applicationTuitionId =
            typeof app.tuitionId === "object"
              ? app.tuitionId?._id
              : app.tuitionId;

          return String(applicationTuitionId) === String(id);
        });

        setApplication(existingApplication || null);
      } catch (err) {
        setApplicationError(err.message || "Unable to check application status.");
      } finally {
        setCheckingApplication(false);
      }
    };

    checkApplication();
  }, [id, user, sessionLoading]);

  const applicationStatus = application?.status;

  const statusDetails = {
    pending: {
      title: "Application Submitted",
      message: "Your application is waiting for the tutor's response.",
      style: "bg-amber-50 border-amber-200 text-amber-800",
      icon: "⏳",
    },
    accepted: {
      title: "Application Accepted",
      message: "Congratulations! The tutor has accepted your application.",
      style: "bg-emerald-50 border-emerald-200 text-emerald-800",
      icon: "✓",
    },
    rejected: {
      title: "Application Rejected",
      message: "Unfortunately, the tutor has rejected your application.",
      style: "bg-red-50 border-red-200 text-red-800",
      icon: "✕",
    },
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-lg text-gray-500">Loading tuition details...</p>
      </main>
    );
  }

  if (error || !tuition) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 text-center">
        <div className="text-5xl">📚</div>
        <h2 className="mt-5 text-2xl font-bold text-gray-900">
          Tuition Not Found
        </h2>
        <p className="mt-2 text-gray-500">
          {error || "This tuition is unavailable."}
        </p>

        <Link
          href="/tuitions"
          className="mt-6 rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white"
        >
          Back to Tuitions
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-emerald-800 px-6 py-14 text-white">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/tuitions"
            className="text-sm text-emerald-200 hover:text-white"
          >
            ← Back to All Tuitions
          </Link>

          <div className="mt-7 flex flex-wrap gap-3">
            <span className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium">
              {tuition.subject}
            </span>

            <span className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium">
              {tuition.mode}
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-bold md:text-5xl">
            {tuition.title}
          </h1>

          <p className="mt-4 text-emerald-100">
            {tuition.classLevel} · {tuition.daysPerWeek} days per week
          </p>
        </div>
      </section>

      {/* Details */}
      <section className="mx-auto grid max-w-5xl gap-8 px-6 py-12 md:grid-cols-3">
        <div className="space-y-7 md:col-span-2">
          {tuition.bannerImage && (
            <img
              src={tuition.bannerImage}
              alt={tuition.title}
              className="h-72 w-full rounded-2xl object-cover shadow-sm"
            />
          )}

          <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900">
              About This Tuition
            </h2>

            <p className="mt-4 whitespace-pre-line leading-8 text-gray-600">
              {tuition.description || "No description provided."}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Tuition Information
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-500">Subject</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {tuition.subject}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Class Level</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {tuition.classLevel}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Teaching Mode</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {tuition.mode}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {tuition.location || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Days Per Week</p>
                <p className="mt-1 font-semibold text-gray-800">
                  {tuition.daysPerWeek} days
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Monthly Fee</p>
                <p className="mt-1 font-semibold text-emerald-800">
                  ৳{tuition.monthlyFee}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Tutor Information
            </h2>

            <div className="mt-4">
              <p className="font-semibold text-gray-800">
                {tuition.tutorName}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {tuition.tutorEmail}
              </p>
            </div>
          </div>
        </div>

        {/* Application Card */}
        <aside>
          <div className="sticky top-28 rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
            <p className="text-sm text-gray-500">Monthly Tuition Fee</p>

            <h2 className="mt-2 text-3xl font-bold text-emerald-800">
              ৳{tuition.monthlyFee}
            </h2>

            <p className="mt-1 text-sm text-gray-500">Per month</p>

            <div className="my-6 border-t border-gray-100" />

            <div className="space-y-4 text-sm text-gray-600">
              <p>📚 {tuition.subject}</p>
              <p>🎓 {tuition.classLevel}</p>
              <p>📍 {tuition.location || "Location not specified"}</p>
              <p>📅 {tuition.daysPerWeek} days/week</p>
            </div>

            <div className="mt-7">
              {checkingApplication || sessionLoading ? (
                <div className="rounded-lg bg-gray-50 px-4 py-4 text-center text-sm text-gray-500">
                  Checking application status...
                </div>
              ) : application ? (
                <div
                  className={`rounded-xl border p-4 ${statusDetails[applicationStatus]?.style || "bg-gray-50 border-gray-200 text-gray-700"}`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    <span className="text-lg">
                      {statusDetails[applicationStatus]?.icon || "ℹ"}
                    </span>
                    <span>
                      {statusDetails[applicationStatus]?.title || "Application Status"}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6">
                    {statusDetails[applicationStatus]?.message ||
                      `Current status: ${applicationStatus}`}
                  </p>
                </div>
              ) : applicationError && user?.role === "student" ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-800">
                  {applicationError}
                </div>
              ) : user?.role === "student" ? (
                <button
                  onClick={() => router.push(`/tuitions/${id}/apply`)}
                  className="w-full rounded-lg bg-emerald-800 px-5 py-3.5 font-semibold text-white transition hover:bg-emerald-900"
                >
                  Apply for This Tuition →
                </button>
              ) : !user ? (
                <button
                  onClick={() => router.push("/login")}
                  className="w-full rounded-lg bg-emerald-800 px-5 py-3.5 font-semibold text-white transition hover:bg-emerald-900"
                >
                  Login to Apply →
                </button>
              ) : (
                <div className="rounded-lg bg-gray-50 p-4 text-center text-sm text-gray-600">
                  Only students can apply for tuition.
                </div>
              )}
            </div>

            <p className="mt-4 text-center text-xs leading-5 text-gray-500">
              {application
                ? "You can track your application status here and on My Applications."
                : "Sign in as a student to apply for this tuition."}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default function TuitionDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          Loading tuition details...
        </main>
      }
    >
      <TuitionDetailsContent />
    </Suspense>
  );
}
