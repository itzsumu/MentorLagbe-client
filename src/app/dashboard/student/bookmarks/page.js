
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function StudentBookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        setError("Please login to view your bookmarks.");
        return;
      }

      const response = await fetch(`${API_URL}/bookmarks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load bookmarks.");
      }

      setBookmarks(data.tuitions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemoveBookmark = async (id) => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove this bookmark?"
    );

    if (!confirmRemove) return;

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

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-600">Loading your bookmarks...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <Link
            href="/dashboard/student"
            className="text-sm text-gray-600 hover:text-[#7B1E34]"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 mt-4">
            My Bookmarks
          </h1>

          <p className="text-gray-600 mt-2">
            Your saved tuition opportunities in one place.
          </p>
        </div>

        <div className="bg-white rounded-xl border p-5 mb-6">
          <p className="text-gray-500 text-sm">Total Bookmarked Tuitions</p>
          <h2 className="text-3xl font-bold text-[#7B1E34] mt-1">
            {bookmarks.length}
          </h2>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-5">
            {error}
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="bg-white border rounded-xl p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              No Bookmarks Yet
            </h2>

            <p className="text-gray-500 mt-2">
              Save tuition posts you are interested in to find them easily later.
            </p>

            <Link
              href="/tuitions"
              className="inline-block mt-5 bg-[#7B1E34] text-white px-6 py-3 rounded-lg hover:opacity-90"
            >
              Explore Tuitions
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((tuition) => (
              <div
                key={tuition._id}
                className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-start gap-3">
                  <span className="text-xs font-semibold bg-pink-50 text-[#7B1E34] px-3 py-1 rounded-full">
                    {tuition.subject}
                  </span>

                  <span className="text-xs text-green-700 bg-green-50 px-3 py-1 rounded-full">
                    Approved
                  </span>
                </div>

                <h2 className="text-lg font-bold text-gray-900 mt-4">
                  {tuition.title}
                </h2>

                <div className="text-sm text-gray-600 space-y-2 mt-4">
                  <p>Class: {tuition.classLevel}</p>
                  <p>Mode: {tuition.mode}</p>
                  <p>Location: {tuition.location || "Not specified"}</p>
                  <p>Days per week: {tuition.daysPerWeek}</p>
                  <p>
                    Monthly Fee: ৳
                    {Number(tuition.monthlyFee).toLocaleString("en-BD")}
                  </p>
                  <p>Tutor: {tuition.tutorName}</p>
                </div>

                <div className="flex gap-3 mt-6">
                  <Link
                    href={`/tuitions/${tuition._id}`}
                    className="flex-1 text-center bg-[#7B1E34] text-white py-2.5 rounded-lg text-sm hover:opacity-90"
                  >
                    View Details
                  </Link>

                  <button
                    onClick={() => handleRemoveBookmark(tuition._id)}
                    disabled={removingId === tuition._id}
                    className="px-4 py-2.5 border border-red-300 text-red-600 rounded-lg text-sm hover:bg-red-50 disabled:opacity-50"
                  >
                    {removingId === tuition._id ? "Removing..." : "Remove"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

