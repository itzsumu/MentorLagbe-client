
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = "http://localhost:5000/api";

export default function PostTuitionPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    classLevel: "",
    mode: "",
    location: "",
    monthlyFee: "",
    daysPerWeek: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      setError("Please login again to continue.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/tuitions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          monthlyFee: Number(formData.monthlyFee),
          daysPerWeek: Number(formData.daysPerWeek),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to post tuition.");
      }

      setSuccess("Tuition posted successfully! Waiting for admin approval.");

      setFormData({
        title: "",
        subject: "",
        classLevel: "",
        mode: "",
        location: "",
        monthlyFee: "",
        daysPerWeek: "",
        description: "",
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <button
            onClick={() => router.push("/dashboard/tutor")}
            className="mb-4 text-sm font-medium text-green-700 hover:underline"
          >
            ← Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold text-gray-900">
            Post a New Tuition
          </h1>
          <p className="mt-2 text-gray-600">
            Share your tuition requirements and connect with interested students.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Tuition Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Physics Home Tutor Needed"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Subject
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. Physics"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Class / Level
              </label>
              <input
                type="text"
                name="classLevel"
                value={formData.classLevel}
                onChange={handleChange}
                placeholder="e.g. HSC, Class 10"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Tuition Mode
              </label>
              <select
                name="mode"
                value={formData.mode}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              >
                <option value="">Select mode</option>
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
                <option value="Both">Both</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Mohammadpur, Dhaka"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Monthly Fee (৳)
              </label>
              <input
                type="number"
                name="monthlyFee"
                value={formData.monthlyFee}
                onChange={handleChange}
                placeholder="e.g. 5000"
                min="1"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Days Per Week
              </label>
              <input
                type="number"
                name="daysPerWeek"
                value={formData.daysPerWeek}
                onChange={handleChange}
                placeholder="e.g. 4"
                min="1"
                max="7"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Tuition Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the tuition requirements..."
              rows="5"
              required
              className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-800 px-6 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Posting..." : "Post Tuition"}
          </button>
        </form>
      </div>
    </main>
  );
}
