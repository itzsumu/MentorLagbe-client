
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function MyApplicationsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      setLoading(false);
      return;
    }

    if (session.user.role !== "student") {
      setError("Only students can access their applications.");
      setLoading(false);
      return;
    }

    const fetchApplications = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login again to view your applications.");
        }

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
          throw new Error(data.message || "Failed to load applications.");
        }

        setApplications(data.applications || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [session, isPending]);

  const getStatusStyle = (status) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading your applications...</p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Login Required
        </h1>

        <p className="mt-3 text-gray-600">
          Please login to view your applications.
        </p>

        <Link
          href="/login"
          className="mt-6 rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white"
        >
          Login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8">
          <p className="font-semibold text-emerald-700">
            STUDENT DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            My Applications
          </h1>

          <p className="mt-2 text-gray-600">
            Track all your tuition applications and their current status.
          </p>
        </div>

        {/* Application Summary */}
        <div className="mb-8 grid gap-5 sm:grid-cols-3">

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Total Applications
            </p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              {applications.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Pending
            </p>
            <h2 className="mt-2 text-3xl font-bold text-amber-600">
              {applications.filter((app) => app.status === "pending").length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              Accepted
            </p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {applications.filter((app) => app.status === "accepted").length}
            </h2>
          </div>

        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Applications List */}
        {applications.length === 0 && !error ? (
          <div className="rounded-xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="text-5xl">📚</div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              No Applications Yet
            </h2>

            <p className="mt-2 text-gray-500">
              You haven't applied for any tuition opportunities yet.
            </p>

            <Link
              href="/tuitions"
              className="mt-6 inline-block rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
            >
              Explore Tuitions
            </Link>
          </div>
        ) : (
          <div className="space-y-5">

            {applications.map((app) => (
              <div
                key={app._id}
                className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                  <div>
                    <span className="text-sm font-semibold text-emerald-700">
                      {app.subject}
                    </span>

                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                      {app.tuitionTitle}
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Applied on:{" "}
                      {new Date(app.appliedAt).toLocaleDateString("en-GB")}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>

                </div>

                <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">

                  <div>
                    <p className="text-sm text-gray-500">
                      Monthly Fee
                    </p>
                    <p className="mt-1 font-semibold text-gray-800">
                      ৳{app.monthlyFee}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Preferred Schedule
                    </p>
                    <p className="mt-1 font-semibold text-gray-800">
                      {app.preferredSchedule}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Application Status
                    </p>
                    <p className="mt-1 font-semibold capitalize text-gray-800">
                      {app.status}
                    </p>
                  </div>

                </div>

                {app.studentNote && (
                  <div className="mt-5 rounded-lg bg-gray-50 p-4">
                    <p className="text-sm font-semibold text-gray-700">
                      Your Note
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {app.studentNote}
                    </p>
                  </div>
                )}

                <div className="mt-5">
                  <Link
                    href={`/tuitions/${app.tuitionId}`}
                    className="font-semibold text-emerald-700 hover:text-emerald-900"
                  >
                    View Tuition Details →
                  </Link>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </main>
  );
}

