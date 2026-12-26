
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

const initialForm = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "Offline",
  location: "",
  monthlyFee: "",
  daysPerWeek: "",
  bannerImage: "",
  description: "",
};

export default function MyTuitionsPage() {
  const [tuitions, setTuitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");

  const getToken = () => sessionStorage.getItem("accessToken");

  const fetchTuitions = async () => {
    const token = getToken();

    if (!token) {
      setError("Please login again to continue.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/tuitions/my-tuitions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load your tuitions.");
      }

      setTuitions(data.tuitions || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTuitions();
  }, []);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const startEditing = (tuition) => {
    setEditingId(tuition._id);
    setMessage("");

    setEditForm({
      title: tuition.title || "",
      subject: tuition.subject || "",
      classLevel: tuition.classLevel || "",
      mode: tuition.mode || "Offline",
      location: tuition.location || "",
      monthlyFee: tuition.monthlyFee ?? "",
      daysPerWeek: tuition.daysPerWeek ?? "",
      bannerImage: tuition.bannerImage || "",
      description: tuition.description || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    const token = getToken();

    if (!token) {
      setMessage("Please login again to continue.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tuitions/${editingId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(editForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update tuition.");
      }

      setMessage(data.message || "Tuition updated successfully.");
      setEditingId(null);
      setEditForm(initialForm);

      await fetchTuitions();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tuition) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${tuition.title}"?`
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      setMessage("Please login again to continue.");
      return;
    }

    setDeletingId(tuition._id);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tuitions/${tuition._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete tuition.");
      }

      setTuitions((previous) =>
        previous.filter((item) => item._id !== tuition._id)
      );

      if (editingId === tuition._id) {
        setEditingId(null);
        setEditForm(initialForm);
      }

      setMessage(data.message || "Tuition deleted successfully.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm(initialForm);
    setMessage("");
  };

  const approvedCount = tuitions.filter(
    (t) => t.approvalStatus === "approved"
  ).length;

  const pendingCount = tuitions.filter(
    (t) => t.approvalStatus === "pending"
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

        <div className="mt-5 mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Tuitions
            </h1>
            <p className="mt-2 text-gray-600">
              Manage and track all your posted tuition listings.
            </p>
          </div>

          <Link
            href="/dashboard/tutor/post-tuition"
            className="rounded-lg bg-green-800 px-5 py-3 text-center font-semibold text-white hover:bg-green-900"
          >
            + Post New Tuition
          </Link>
        </div>

        {message && (
          <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            {message}
          </div>
        )}

        {loading ? (
          <p className="py-16 text-center text-gray-500">
            Loading your tuitions...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-700">
            {error}
            <button
              onClick={() => {
                setLoading(true);
                fetchTuitions();
              }}
              className="ml-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-500">Total Tuitions</p>
                <h2 className="mt-2 text-3xl font-bold text-gray-900">
                  {tuitions.length}
                </h2>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-500">Approved</p>
                <h2 className="mt-2 text-3xl font-bold text-green-700">
                  {approvedCount}
                </h2>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-500">Pending Review</p>
                <h2 className="mt-2 text-3xl font-bold text-yellow-600">
                  {pendingCount}
                </h2>
              </div>
            </div>

            {tuitions.length === 0 ? (
              <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
                <h2 className="text-xl font-semibold text-gray-800">
                  No Tuitions Posted Yet
                </h2>
                <p className="mt-2 text-gray-500">
                  You haven't posted any tuition listings.
                </p>
                <Link
                  href="/dashboard/tutor/post-tuition"
                  className="mt-5 inline-block rounded-lg bg-green-800 px-5 py-3 font-semibold text-white hover:bg-green-900"
                >
                  Post Your First Tuition
                </Link>
              </div>
            ) : (
              <div className="space-y-5">
                {tuitions.map((tuition) => {
                  const status = tuition.approvalStatus || "pending";

                  return (
                    <div
                      key={tuition._id}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
                    >
                      {editingId === tuition._id ? (
                        <form onSubmit={handleUpdate}>
                          <h2 className="mb-5 text-xl font-bold text-gray-900">
                            Edit Tuition
                          </h2>

                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Tuition Title
                              </label>
                              <input
                                name="title"
                                value={editForm.title}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Subject
                              </label>
                              <input
                                name="subject"
                                value={editForm.subject}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Class Level
                              </label>
                              <input
                                name="classLevel"
                                value={editForm.classLevel}
                                onChange={handleFormChange}
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Mode
                              </label>
                              <select
                                name="mode"
                                value={editForm.mode}
                                onChange={handleFormChange}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              >
                                <option value="Offline">Offline</option>
                                <option value="Online">Online</option>
                              </select>
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Location
                              </label>
                              <input
                                name="location"
                                value={editForm.location}
                                onChange={handleFormChange}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Monthly Fee (৳)
                              </label>
                              <input
                                type="number"
                                name="monthlyFee"
                                value={editForm.monthlyFee}
                                onChange={handleFormChange}
                                min="1"
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Days Per Week
                              </label>
                              <input
                                type="number"
                                name="daysPerWeek"
                                value={editForm.daysPerWeek}
                                onChange={handleFormChange}
                                min="1"
                                max="7"
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-sm font-medium text-gray-700">
                                Banner Image URL
                              </label>
                              <input
                                name="bannerImage"
                                value={editForm.bannerImage}
                                onChange={handleFormChange}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                              />
                            </div>
                          </div>

                          <div className="mt-4">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                              Description
                            </label>
                            <textarea
                              name="description"
                              value={editForm.description}
                              onChange={handleFormChange}
                              required
                              rows={4}
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
                            />
                          </div>

                          <p className="mt-3 text-sm text-yellow-700">
                            Note: After editing, this tuition will return to
                            Pending status for admin approval.
                          </p>

                          <div className="mt-5 flex flex-wrap gap-3">
                            <button
                              type="submit"
                              disabled={saving}
                              className="rounded-lg bg-green-800 px-5 py-2.5 font-semibold text-white hover:bg-green-900 disabled:opacity-50"
                            >
                              {saving ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                              type="button"
                              onClick={cancelEditing}
                              disabled={saving}
                              className="rounded-lg border border-gray-300 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex flex-col justify-between gap-4 sm:flex-row">
                            <div>
                              <h2 className="text-xl font-bold text-gray-900">
                                {tuition.title}
                              </h2>

                              <p className="mt-2 text-sm text-gray-500">
                                {tuition.subject} · {tuition.classLevel} ·{" "}
                                {tuition.mode}
                              </p>
                            </div>

                            <span
                              className={`h-fit w-fit rounded-full px-4 py-2 text-xs font-semibold capitalize ${getStatusStyle(status)}`}
                            >
                              {status}
                            </span>
                          </div>

                          <div className="mt-5 grid gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
                            <div>
                              <p className="text-xs text-gray-500">
                                Monthly Fee
                              </p>
                              <p className="mt-1 font-semibold text-gray-800">
                                ৳
                                {Number(
                                  tuition.monthlyFee
                                ).toLocaleString()}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Location
                              </p>
                              <p className="mt-1 font-semibold text-gray-800">
                                {tuition.location || "Not specified"}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">
                                Days Per Week
                              </p>
                              <p className="mt-1 font-semibold text-gray-800">
                                {tuition.daysPerWeek} days
                              </p>
                            </div>
                          </div>

                          <div className="mt-5 border-t border-gray-100 pt-4">
                            <p className="text-sm leading-6 text-gray-600">
                              {tuition.description}
                            </p>
                          </div>

                          <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                            <button
                              onClick={() => startEditing(tuition)}
                              className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white hover:bg-blue-800"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(tuition)}
                              disabled={deletingId === tuition._id}
                              className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              {deletingId === tuition._id
                                ? "Deleting..."
                                : "Delete"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

