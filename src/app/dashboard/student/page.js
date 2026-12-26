
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function StudentDashboard() {
  const { data: session, isPending } = authClient.useSession();

  const [applications, setApplications] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [plan, setPlan] = useState("free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");

  const user = session?.user;

  const fetchDashboard = useCallback(async () => {
    if (isPending) return;

    if (!user || user.role !== "student") {
      setLoading(false);
      return;
    }

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      setError("Please login again to view your dashboard.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [applicationResponse, bookmarkResponse, userResponse] =
        await Promise.all([
          fetch(`${API_URL}/applications/my-applications`, { headers }),
          fetch(`${API_URL}/bookmarks`, { headers }),
          fetch(`${API_URL}/me`, { headers }),
        ]);

      const [applicationData, bookmarkData, userData] =
        await Promise.all([
          applicationResponse.json(),
          bookmarkResponse.json(),
          userResponse.json(),
        ]);

      if (!applicationResponse.ok || !applicationData.success) {
        throw new Error(
          applicationData.message || "Failed to load applications."
        );
      }

      if (!bookmarkResponse.ok || !bookmarkData.success) {
        throw new Error(
          bookmarkData.message || "Failed to load bookmarks."
        );
      }

      if (!userResponse.ok || !userData.success) {
        throw new Error(
          userData.message || "Failed to load account information."
        );
      }

      setApplications(applicationData.applications || []);
      setBookmarks(bookmarkData.tuitions || []);

      const currentUser = userData.user || userData;
      setPlan(currentUser.plan || "free");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [user, isPending]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleRemoveBookmark = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this bookmark?"
    );

    if (!confirmed) return;

    try {
      setRemovingId(id);

      const token = sessionStorage.getItem("accessToken");

      const response = await fetch(`${API_URL}/bookmarks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove bookmark.");
      }

      setBookmarks((prev) =>
        prev.filter((tuition) => tuition._id !== id)
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setRemovingId("");
    }
  };

  const pendingApplications = applications.filter(
    (app) => app.status === "pending"
  ).length;

  const acceptedApplications = applications.filter(
    (app) => app.status === "accepted"
  ).length;

  const rejectedApplications = applications.filter(
    (app) => app.status === "rejected"
  ).length;

  const getStatusStyle = (status) => {
    if (status === "accepted") return "bg-green-100 text-green-700";
    if (status === "rejected") return "bg-red-100 text-red-700";
    return "bg-amber-100 text-amber-700";
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading your dashboard...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-gray-50 px-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">
          Please Login
        </h1>
        <p className="mt-2 text-gray-500">
          Login to access your student dashboard.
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

  if (user.role !== "student") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-6 text-center">
        <p className="text-gray-600">
          This dashboard is only available for students.
        </p>
      </main>
    );
  }

  const stats = [
    {
      title: "Total Applications",
      count: applications.length,
      icon: "📋",
      color: "bg-blue-50 text-blue-800",
    },
    {
      title: "Pending Applications",
      count: pendingApplications,
      icon: "⏳",
      color: "bg-amber-50 text-amber-800",
    },
    {
      title: "Accepted Applications",
      count: acceptedApplications,
      icon: "✓",
      color: "bg-green-50 text-green-800",
    },
    {
      title: "My Bookmarks",
      count: bookmarks.length,
      icon: "🔖",
      color: "bg-pink-50 text-[#7B1E34]",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Welcome Section */}
      <section className="bg-emerald-800 px-6 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="font-medium text-emerald-200">
            STUDENT DASHBOARD
          </p>

          <h1 className="mt-3 text-3xl font-bold md:text-4xl">
            Welcome back, {user.name}!
          </h1>

          <p className="mt-3 text-emerald-100">
            Manage your applications, saved tuitions and membership
            from one place.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-6 py-10">

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            <p>{error}</p>
            <button
              onClick={fetchDashboard}
              className="mt-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {!error && (
          <>
            {/* Overview */}
            <section>
              <h2 className="mb-6 text-2xl font-bold text-gray-900">
                Dashboard Overview
              </h2>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-500">
                        {stat.title}
                      </p>
                      <span
                        className={`rounded-xl px-3 py-2 text-xl ${stat.color}`}
                      >
                        {stat.icon}
                      </span>
                    </div>

                    <h3 className="mt-4 text-3xl font-bold text-gray-900">
                      {stat.count}
                    </h3>
                  </div>
                ))}
              </div>
            </section>

            {/* Membership */}
            <section className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    YOUR MEMBERSHIP
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    Current Plan:{" "}
                    <span className="text-emerald-800">
                      {plan.toUpperCase()}
                    </span>
                  </h2>

                  <p className="mt-2 text-sm text-gray-600">
                    {plan.toLowerCase() === "pro"
                      ? "You are enjoying unlimited tuition bookmarks."
                      : `Free members can save up to 5 tuition bookmarks. You have saved ${bookmarks.length} of 5.`}
                  </p>
                </div>

                {plan.toLowerCase() === "pro" ? (
                  <span className="w-fit rounded-lg bg-emerald-50 px-5 py-3 font-semibold text-emerald-800">
                    ✓ Pro Member
                  </span>
                ) : (
                  <Link
                    href="/pricing"
                    className="w-fit rounded-lg bg-amber-500 px-6 py-3 text-center font-semibold text-white transition hover:bg-amber-600"
                  >
                    ★ Upgrade to Pro
                  </Link>
                )}
              </div>
            </section>

            {/* Applications */}
            <section>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    My Applications
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Track your tuition applications and their status.
                  </p>
                </div>

                <span className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800">
                  {applications.length} Total
                </span>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-2xl border border-gray-100 bg-white px-6 py-12 text-center shadow-sm">
                  <div className="text-4xl">📚</div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900">
                    No Applications Yet
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Explore tuition opportunities and apply for a suitable tutor.
                  </p>
                  <Link
                    href="/tuitions"
                    className="mt-5 inline-block rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
                  >
                    Find Tuition
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {applications.map((app) => (
                    <div
                      key={app._id}
                      className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <span className="text-sm font-semibold text-emerald-700">
                            {app.subject}
                          </span>

                          <h3 className="mt-1 text-xl font-bold text-gray-900">
                            {app.tuitionTitle || app.title || "Tuition"}
                          </h3>

                          <p className="mt-2 text-sm text-gray-500">
                            Applied on:{" "}
                            {app.appliedAt
                              ? new Date(app.appliedAt).toLocaleDateString("en-GB")
                              : "Date unavailable"}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(app.status)}`}
                        >
                          {app.status}
                        </span>
                      </div>

                      <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <p className="text-sm text-gray-500">Monthly Fee</p>
                          <p className="mt-1 font-semibold text-gray-800">
                            ৳{Number(app.monthlyFee || 0).toLocaleString("en-BD")}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">
                            Preferred Schedule
                          </p>
                          <p className="mt-1 font-semibold text-gray-800">
                            {app.preferredSchedule || "Not specified"}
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

              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <span className="text-amber-700">
                  Pending: {pendingApplications}
                </span>
                <span className="text-green-700">
                  Accepted: {acceptedApplications}
                </span>
                <span className="text-red-700">
                  Rejected: {rejectedApplications}
                </span>
              </div>
            </section>

            {/* Bookmarks */}
            <section>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    My Bookmarks
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Your saved tuition opportunities.
                  </p>
                </div>

                <span className="rounded-lg bg-pink-50 px-4 py-2 text-sm font-semibold text-[#7B1E34]">
                  {bookmarks.length} Saved
                </span>
              </div>

              {bookmarks.length === 0 ? (
                <div className="rounded-2xl border border-gray-100 bg-white px-6 py-12 text-center shadow-sm">
                  <div className="text-4xl">🔖</div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900">
                    No Bookmarks Yet
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Save tuition posts to find them easily later.
                  </p>
                  <Link
                    href="/tuitions"
                    className="mt-5 inline-block rounded-lg bg-[#7B1E34] px-6 py-3 font-semibold text-white hover:opacity-90"
                  >
                    Explore Tuitions
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {bookmarks.map((tuition) => (
                    <div
                      key={tuition._id}
                      className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-[#7B1E34]">
                          {tuition.subject}
                        </span>

                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">
                          Approved
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-gray-900">
                        {tuition.title}
                      </h3>

                      <div className="mt-4 space-y-2 text-sm text-gray-600">
                        <p>Class: {tuition.classLevel}</p>
                        <p>Mode: {tuition.mode}</p>
                        <p>Location: {tuition.location || "Not specified"}</p>
                        <p>Days per week: {tuition.daysPerWeek}</p>
                        <p>
                          Monthly Fee: ৳
                          {Number(tuition.monthlyFee || 0).toLocaleString("en-BD")}
                        </p>
                        <p>Tutor: {tuition.tutorName}</p>
                      </div>

                      <div className="mt-6 flex gap-3">
                        <Link
                          href={`/tuitions/${tuition._id}`}
                          className="flex-1 rounded-lg bg-[#7B1E34] py-2.5 text-center text-sm text-white hover:opacity-90"
                        >
                          View Details
                        </Link>

                        <button
                          onClick={() => handleRemoveBookmark(tuition._id)}
                          disabled={removingId === tuition._id}
                          className="rounded-lg border border-red-300 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {removingId === tuition._id
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Find Tuition */}
            <section className="rounded-2xl bg-emerald-800 p-8 text-white">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-2xl font-bold">
                    Looking for a Tutor?
                  </h2>
                  <p className="mt-2 text-emerald-100">
                    Explore available tuition posts and find the right tutor.
                  </p>
                </div>

                <Link
                  href="/tuitions"
                  className="w-fit rounded-lg bg-white px-6 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  Find Tuition →
                </Link>
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}

