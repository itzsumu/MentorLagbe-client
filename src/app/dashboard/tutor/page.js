
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

const initialFormData = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "",
  location: "",
  monthlyFee: "",
  daysPerWeek: "",
  description: "",
};

export default function TutorDashboard() {
  const [tuitions, setTuitions] = useState([]);
  const [applications, setApplications] = useState([]);
  const [plan, setPlan] = useState("free");
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [posting, setPosting] = useState(false);
  const [formData, setFormData] = useState(initialFormData);

  // Tuition image states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const token = () => sessionStorage.getItem("accessToken");

  const fetchDashboard = useCallback(async () => {
    const accessToken = token();

    if (!accessToken) {
      const errorMessage = "Please login again to continue.";
      setError(errorMessage);
      toast.error(errorMessage);
      setLoading(false);
      return;
    }

    try {
      setError("");

      const headers = {
        Authorization: `Bearer ${accessToken}`,
      };

      const [tuitionResponse, applicationResponse, userResponse] =
        await Promise.all([
          fetch(`${API_URL}/tuitions/my-tuitions`, { headers }),
          fetch(`${API_URL}/applications/tutor-applications`, { headers }),
          fetch(`${API_URL}/me`, { headers }),
        ]);

      const tuitionData = await tuitionResponse.json();
      const applicationData = await applicationResponse.json();
      const userData = await userResponse.json();

      if (!tuitionResponse.ok) {
        throw new Error(
          tuitionData.message || "Failed to load your tuitions."
        );
      }

      if (!applicationResponse.ok) {
        throw new Error(
          applicationData.message || "Failed to load applications."
        );
      }

      if (!userResponse.ok) {
        throw new Error(
          userData.message || "Failed to load account details."
        );
      }

      const currentUser = userData.user || userData;

      console.log(
        "FULL TUTOR API DATA:",
        JSON.stringify(userData, null, 2)
      );
      console.log("Tutor Plan from API:", currentUser.plan);

      if (currentUser.role !== "tutor") {
        throw new Error("Only tutors can access this dashboard.");
      }

      setTuitions(tuitionData.tuitions || []);
      setApplications(applicationData.applications || []);
      setUser(currentUser);
      setPlan(currentUser.plan || "free");
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Tuition statistics
  const pendingTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus === "pending"
  ).length;

  const approvedTuitions = tuitions.filter(
    (tuition) =>
      tuition.approvalStatus === "approved" &&
      tuition.isActive === true
  ).length;

  const rejectedTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus === "rejected"
  ).length;

  // Application statistics
  const pendingApplications = applications.filter(
    (application) => application.status === "pending"
  ).length;

  const acceptedApplications = applications.filter(
    (application) => application.status === "accepted"
  ).length;

  const rejectedApplications = applications.filter(
    (application) => application.status === "rejected"
  ).length;

  const isPro = plan?.toLowerCase() === "pro";
  const freeLimitReached = !isPro && tuitions.length >= 2;

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "approved":
      case "accepted":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // Accept or reject an application
  const handleStatusUpdate = async (id, status) => {
    const accessToken = token();

    if (!accessToken) {
      const errorMessage = "Please login again to continue.";
      setError(errorMessage);
      toast.error(errorMessage);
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
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update application."
        );
      }

      setApplications((previous) =>
        previous.map((application) =>
          application._id === id
            ? { ...application, status }
            : application
        )
      );

      setMessage(`Application ${status} successfully.`);
      toast.success(`Application ${status} successfully!`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to update application.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Handle tuition image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    if (!file.type.startsWith("image/")) {
      const errorMessage = "Please select a valid image file.";
      setError(errorMessage);
      toast.error(errorMessage);
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      const errorMessage = "Image size must be 5 MB or less.";
      setError(errorMessage);
      toast.error(errorMessage);
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    toast.success("Image selected successfully!");
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    const imageInput = document.getElementById("tuition-image");

    if (imageInput) {
      imageInput.value = "";
    }
  };

  // Handle new tuition form submission
  const handlePostTuition = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const accessToken = token();

    if (!accessToken) {
      const errorMessage = "Please login again to continue.";
      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    if (freeLimitReached) {
      const errorMessage =
        "You have reached the Free plan limit. Upgrade to Pro to post more tuitions.";
      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    setPosting(true);

    try {
      let bannerImage = "";

      // Step 1: Upload image to ImgBB
      if (selectedImage) {
        const imageData = new FormData();
        imageData.append("image", selectedImage);

        const uploadResponse = await fetch(`${API_URL}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          body: imageData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadResult.message || "Image upload failed."
          );
        }

        bannerImage = uploadResult.imageUrl;

        if (!bannerImage) {
          throw new Error("Image URL was not returned by ImgBB.");
        }

        toast.success("Image uploaded successfully!");
      }

      // Step 2: Create tuition with image URL
      const response = await fetch(`${API_URL}/tuitions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          ...formData,
          monthlyFee: Number(formData.monthlyFee),
          daysPerWeek: Number(formData.daysPerWeek),
          bannerImage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to post tuition."
        );
      }

      setFormData(initialFormData);
      setSelectedImage(null);
      setImagePreview("");

      const imageInput = document.getElementById("tuition-image");

      if (imageInput) {
        imageInput.value = "";
      }

      setMessage(
        "Tuition posted successfully! It is now waiting for admin approval."
      );

      toast.success(
        "Tuition posted successfully! Waiting for admin approval."
      );

      await fetchDashboard();
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to post tuition.");
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-20">
        <p className="text-center text-gray-500">
          Loading your dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-green-700">
            TUTOR PANEL
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Welcome, {user?.name || "Tutor"}!
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your tuition posts, review student applications and track
            your membership.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => setError("")}
              className="ml-3 font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Overview */}
        <section className="mb-10">
          <h2 className="mb-5 text-xl font-bold text-gray-900">
            Dashboard Overview
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Tuitions Posted"
              value={tuitions.length}
              color="text-gray-900"
            />

            <StatCard
              title="Approved Tuitions"
              value={approvedTuitions}
              color="text-green-700"
            />

            <StatCard
              title="Pending Tuitions"
              value={pendingTuitions}
              color="text-yellow-600"
            />

            <StatCard
              title="Rejected Tuitions"
              value={rejectedTuitions}
              color="text-red-600"
            />

            <StatCard
              title="Total Applicants Received"
              value={applications.length}
              color="text-gray-900"
            />

            <StatCard
              title="Pending Applications"
              value={pendingApplications}
              color="text-yellow-600"
            />

            <StatCard
              title="Accepted Applications"
              value={acceptedApplications}
              color="text-green-700"
            />

            <StatCard
              title="Rejected Applications"
              value={rejectedApplications}
              color="text-red-600"
            />
          </div>
        </section>

        {/* Membership */}
        <section className="mb-10 rounded-2xl border border-green-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-gray-500">
                YOUR MEMBERSHIP
              </p>

              <h2 className="mt-2 text-2xl font-bold text-gray-900">
                {isPro ? "Pro Tutor" : "Free Tutor"}
              </h2>

              {isPro ? (
                <p className="mt-2 text-sm text-green-700">
                  You have unlimited tuition posting access.
                </p>
              ) : (
                <p className="mt-2 text-sm text-gray-600">
                  Free plan: {tuitions.length} of 2 tuition posts used.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              {!isPro && (
                <>
                  <p className="text-sm font-semibold text-gray-700">
                    Upgrade for $15
                  </p>

                  <Link
                    href="/pricing"
                    className="rounded-lg bg-green-800 px-6 py-3 text-center font-semibold text-white hover:bg-green-900"
                  >
                    Upgrade to Pro
                  </Link>
                </>
              )}

              {isPro && (
                <span className="rounded-full bg-green-100 px-5 py-2 text-sm font-semibold text-green-700">
                  Pro Membership Active
                </span>
              )}
            </div>
          </div>
        </section>

        {/* My Tuitions */}
        <section className="mb-10" id="my-tuitions">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                My Tuitions
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                All your posted tuition listings and their approval status.
              </p>
            </div>

            <a
              href="#post-tuition"
              className="w-fit rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
            >
              + Post New Tuition
            </a>
          </div>

          {tuitions.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
              <h3 className="text-lg font-semibold text-gray-800">
                No Tuitions Posted Yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Your tuition listings will appear here after you post them.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tuitions.map((tuition) => (
                <div
                  key={tuition._id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {tuition.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {tuition.subject} · {tuition.classLevel} · {tuition.mode}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-4 py-2 text-xs font-semibold capitalize ${getStatusStyle(
                        tuition.approvalStatus
                      )}`}
                    >
                      {tuition.approvalStatus || "Pending"}
                    </span>
                  </div>

                  {tuition.bannerImage && (
                    <img
                      src={tuition.bannerImage}
                      alt={tuition.title}
                      className="mt-4 h-48 w-full rounded-xl object-cover"
                    />
                  )}

                  <div className="mt-5 grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-gray-500">Monthly Fee</p>
                      <p className="mt-1 font-semibold text-gray-800">
                        ৳{Number(tuition.monthlyFee).toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {tuition.location}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Days Per Week</p>
                      <p className="mt-1 font-semibold text-gray-800">
                        {tuition.daysPerWeek} days
                      </p>
                    </div>
                  </div>

                  {tuition.description && (
                    <p className="mt-4 border-t border-gray-100 pt-4 text-sm leading-6 text-gray-600">
                      {tuition.description}
                    </p>
                  )}

                  {tuition.isActive === false && (
                    <p className="mt-3 text-sm font-medium text-red-600">
                      This tuition is currently inactive.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Incoming Applications */}
        <section className="mb-10" id="applications">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Incoming Applications
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review students who have applied to your tuition listings.
            </p>
          </div>

          {applications.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
              <h3 className="text-lg font-semibold text-gray-800">
                No Applications Yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Student applications will appear here.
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
                      <h3 className="text-lg font-bold text-gray-900">
                        {application.studentName}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {application.studentEmail}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-4 py-2 text-xs font-semibold capitalize ${getStatusStyle(
                        application.status
                      )}`}
                    >
                      {application.status || "Pending"}
                    </span>
                  </div>

                  <div className="mt-5 rounded-xl bg-gray-50 p-4">
                    <p className="text-xs font-medium text-gray-500">
                      Applied For
                    </p>

                    <h4 className="mt-1 font-semibold text-gray-900">
                      {application.tuitionTitle}
                    </h4>

                    <p className="mt-1 text-sm text-gray-600">
                      {application.subject} · ৳
                      {Number(application.monthlyFee).toLocaleString()} / month
                    </p>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-500">Student Phone</p>
                      <p className="mt-1 font-medium text-gray-800">
                        {application.studentPhone || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Preferred Schedule
                      </p>
                      <p className="mt-1 font-medium text-gray-800">
                        {application.preferredSchedule || "Not provided"}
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
                      {application.appliedAt || application.createdAt
                        ? new Date(
                            application.appliedAt || application.createdAt
                          ).toLocaleDateString()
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
        </section>

        {/* Post Tuition */}
        <section className="mb-10" id="post-tuition">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Post New Tuition
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a tuition listing and connect with interested students.
            </p>
          </div>

          {freeLimitReached ? (
            <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
              <h3 className="text-xl font-bold text-gray-900">
                Free Plan Limit Reached
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-700">
                You have already posted {tuitions.length} tuitions. Free
                Tutors can post a maximum of 2 tuitions. Upgrade to Pro to
                post unlimited tuitions.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href="/pricing"
                  className="rounded-lg bg-green-800 px-6 py-3 font-semibold text-white hover:bg-green-900"
                >
                  Upgrade to Pro – $15
                </Link>

                <span className="text-sm text-gray-600">
                  Unlimited tuition posts with Pro.
                </span>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handlePostTuition}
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

              {/* Tuition Banner Image Upload */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Tuition Banner Image (Optional)
                </label>

                <input
                  id="tuition-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Upload an image for your tuition post. Maximum size: 5 MB.
                </p>

                {imagePreview && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-medium text-gray-700">
                      Image Preview
                    </p>

                    <img
                      src={imagePreview}
                      alt="Tuition banner preview"
                      className="h-48 w-full rounded-xl border border-gray-200 object-cover"
                    />

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="mt-2 text-sm font-medium text-red-600 hover:underline"
                    >
                      Remove Image
                    </button>
                  </div>
                )}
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

              <button
                type="submit"
                disabled={posting}
                className="w-full rounded-lg bg-green-800 px-6 py-3 font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {posting
                  ? selectedImage
                    ? "Uploading Image & Posting..."
                    : "Posting..."
                  : "Post Tuition"}
              </button>
            </form>
          )}
        </section>

      </div>
    </main>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>

      <h3 className={`mt-2 text-3xl font-bold ${color}`}>
        {value}
      </h3>
    </div>
  );
}

