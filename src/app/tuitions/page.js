
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function TuitionsPage() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const user = session?.user;

  const [tuitions, setTuitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [mode, setMode] = useState("");

  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [bookmarkLoading, setBookmarkLoading] = useState("");

  const fetchTuitions = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) params.append("search", search.trim());
      if (subject) params.append("subject", subject);
      if (classLevel) params.append("classLevel", classLevel);
      if (mode) params.append("mode", mode);

      const response = await fetch(
        `${API_URL}/tuitions?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load tuitions.");
      }

      setTuitions(data.tuitions || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch available tuitions
  useEffect(() => {
    fetchTuitions();
  }, [search, subject, classLevel, mode]);

  // Fetch student's existing bookmarks
  useEffect(() => {
    const fetchBookmarks = async () => {
      if (sessionLoading || user?.role !== "student") return;

      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) return;

        const response = await fetch(`${API_URL}/bookmarks`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setBookmarkedIds(
            (data.tuitions || []).map((tuition) => tuition._id)
          );
        }
      } catch (err) {
        console.error("Fetch bookmarks error:", err);
      }
    };

    fetchBookmarks();
  }, [user, sessionLoading]);

  // Add or remove bookmark
  const handleBookmark = async (tuitionId) => {
    if (!user) {
      alert("Please login as a student to bookmark tuitions.");
      return;
    }

    if (user.role !== "student") {
      alert("Only students can bookmark tuitions.");
      return;
    }

    try {
      setBookmarkLoading(tuitionId);

      const token = sessionStorage.getItem("accessToken");
      const isBookmarked = bookmarkedIds.includes(tuitionId);

      const response = await fetch(
        `${API_URL}/bookmarks/${tuitionId}`,
        {
          method: isBookmarked ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Bookmark action failed.");
      }

      if (isBookmarked) {
        setBookmarkedIds((prev) =>
          prev.filter((id) => id !== tuitionId)
        );
      } else {
        setBookmarkedIds((prev) => [...prev, tuitionId]);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setBookmarkLoading("");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setSubject("");
    setClassLevel("");
    setMode("");
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <section className="bg-emerald-800 px-6 py-16 text-center text-white">
        <p className="font-medium text-emerald-200">
          FIND YOUR PERFECT MATCH
        </p>

        <h1 className="mt-3 text-3xl font-bold md:text-5xl">
          Explore Tuition Opportunities
        </h1>

        <p className="mx-auto mt-4 max-w-2xl leading-7 text-emerald-100">
          Discover suitable tuition opportunities and connect with
          experienced tutors.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        {/* Search and Filters */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Find a Tuition
          </h2>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              placeholder="Search tuition..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
            />

            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
            >
              <option value="">All Subjects</option>
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Biology">Biology</option>
              <option value="English">English</option>
              <option value="ICT">ICT</option>
            </select>

            <select
              value={classLevel}
              onChange={(e) => setClassLevel(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
            >
              <option value="">All Class Levels</option>
              <option value="Class 6">Class 6</option>
              <option value="Class 7">Class 7</option>
              <option value="Class 8">Class 8</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 10">Class 10</option>
              <option value="SSC">SSC</option>
              <option value="HSC">HSC</option>
            </select>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-emerald-700"
            >
              <option value="">All Modes</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>

          <button
            onClick={clearFilters}
            className="mt-5 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Clear All Filters
          </button>
        </div>

        {/* Tuition Results */}
        <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-gray-900">
            Available Tuitions
          </h2>

          <p className="text-sm text-gray-500">
            {tuitions.length} opportunities found
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading tuition opportunities...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
            {error}
          </div>
        ) : tuitions.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <div className="text-5xl">📚</div>
            <h3 className="mt-4 text-xl font-bold text-gray-800">
              No Tuitions Found
            </h3>
            <p className="mt-2 text-gray-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tuitions.map((tuition) => {
              const isBookmarked = bookmarkedIds.includes(tuition._id);

              return (
                <div
                  key={tuition._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {tuition.bannerImage ? (
                    <img
                      src={tuition.bannerImage}
                      alt={tuition.title}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-40 items-center justify-center bg-gradient-to-br from-emerald-100 to-amber-100 text-5xl">
                      📖
                    </div>
                  )}

                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                          {tuition.subject}
                        </span>

                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                          {tuition.mode}
                        </span>
                      </div>

                      {user?.role === "student" && (
                        <button
                          onClick={() => handleBookmark(tuition._id)}
                          disabled={bookmarkLoading === tuition._id}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${
                            isBookmarked
                              ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                              : "border-gray-300 bg-white text-gray-600 hover:border-emerald-700 hover:text-emerald-800"
                          }`}
                        >
                         {bookmarkLoading === tuition._id
                            ? "Please wait..."
                            : isBookmarked
                            ? "🔖 Saved"
                            : "🔖 Bookmark"}
                        </button>
                      )}
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-gray-900">
                      {tuition.title}
                    </h3>

                    <div className="mt-4 space-y-2 text-sm text-gray-600">
                      <p>🎓 Class: {tuition.classLevel}</p>
                      <p>📍 Location: {tuition.location || "Not specified"}</p>
                      <p>📅 Days: {tuition.daysPerWeek} days/week</p>
                      <p className="font-semibold text-emerald-800">
                        💰 ৳{tuition.monthlyFee}/month
                      </p>
                    </div>

                    <Link
                      href={`/tuitions/${tuition._id}`}
                      className="mt-6 block rounded-lg bg-emerald-800 px-4 py-3 text-center font-semibold text-white transition hover:bg-emerald-900"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

