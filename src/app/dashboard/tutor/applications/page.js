
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function TutorApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchApplications = async () => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      setError("Please login again to continue.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/applications/tutor-applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load applications.");
      }

      setApplications(data.applications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      setError("Please login again to continue.");
      return;
    }

    setUpdatingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/applications/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update application.");
      }

      setApplications((previous) =>
        previous.map((application) =>
          application._id === id
            ? { ...application, status }
            : application
        )
      );

      setMessage(`Application ${status} successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const pendingCount = applications.filter(
    (application) => application.status === "pending"
  ).length;

  const acceptedCount = applications.filter(
    (application) => application.status === "accepted"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "rejected"
  ).length;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/dashboard/tutor"
          className="text-sm font-medium text-green-700 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-5 mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Student Applications
          </h1>
          <p className="mt-2 text-gray-600">
            Review applications from students interested in your tuitions.
          </p>
        </div>

        {!loading && !error && (
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Pending</p>
              <h2 className="mt-2 text-3xl font-bold text-yellow-600">
                {pendingCount}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Accepted</p>
              <h2 className="mt-2 text-3xl font-bold text-green-700">
                {acceptedCount}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Rejected</p>
              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {rejectedCount}
              </h2>
            </div>
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-16 text-center text-gray-500">
            Loading applications...
          </p>
        ) : applications.length === 0 && !error ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No Applications Yet
            </h2>
            <p className="mt-2 text-gray-500">
              Student applications for your tuition posts will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((application) => (
              <div
                key={application._id}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {application.studentName}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {application.studentEmail}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-semibold capitalize ${getStatusStyle(application.status)}`}
                  >
                    {application.status || "Pending"}
                  </span>
                </div>

                <div className="mt-5 rounded-xl bg-gray-50 p-4">
                  <p className="text-xs font-medium text-gray-500">
                    Applied For
                  </p>
                  <h3 className="mt-1 font-semibold text-gray-900">
                    {application.tuitionTitle}
                  </h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {application.subject} · ৳
                    {Number(application.monthlyFee).toLocaleString()} / month
                  </p>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Student Phone</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {application.studentPhone}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Preferred Schedule</p>
                    <p className="mt-1 font-medium text-gray-800">
                      {application.preferredSchedule}
                    </p>
                  </div>
                </div>

                {application.studentNote && (
                  <div className="mt-5">
                    <p className="text-xs text-gray-500">Student's Note</p>
                    <p className="mt-1 rounded-lg bg-gray-50 p-3 text-sm leading-6 text-gray-700">
                      {application.studentNote}
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-500">
                    Applied:{" "}
                    {application.appliedAt
                      ? new Date(application.appliedAt).toLocaleDateString()
                      : "N/A"}
                  </p>

                  {application.status === "pending" ? (
                    <div className="flex gap-3">
                      <button
                        onClick={() =>
                          handleStatusUpdate(application._id, "accepted")
                        }
                        disabled={updatingId === application._id}
                        className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                      >
                        {updatingId === application._id
                          ? "Updating..."
                          : "Accept"}
                      </button>

                      <button
                        onClick={() =>
                          handleStatusUpdate(application._id, "rejected")
                        }
                        disabled={updatingId === application._id}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm font-medium text-gray-500">
                      Application reviewed
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

