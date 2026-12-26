
"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [tuitions, setTuitions] = useState([]);
  const [pendingTuitions, setPendingTuitions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processingId, setProcessingId] = useState("");

  const getHeaders = () => {
    const token = sessionStorage.getItem("accessToken");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const fetchAdminData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        const errorMessage = "Please login with your Admin account.";
        setError(errorMessage);
        toast.error(errorMessage);
        return;
      }

      const headers = getHeaders();

      const [
        dashboardRes,
        usersRes,
        tuitionsRes,
        pendingRes,
        paymentsRes,
      ] = await Promise.all([
        fetch(`${API_URL}/admin/dashboard`, { headers }),
        fetch(`${API_URL}/admin/users`, { headers }),
        fetch(`${API_URL}/tuitions/admin/all`, { headers }),
        fetch(`${API_URL}/tuitions/pending`, { headers }),
        fetch(`${API_URL}/payments/admin/all`, { headers }),
      ]);

      const responses = [
        dashboardRes,
        usersRes,
        tuitionsRes,
        pendingRes,
        paymentsRes,
      ];

      if (
        responses.some(
          (response) =>
            response.status === 401 || response.status === 403
        )
      ) {
        throw new Error(
          "Access denied. Please login with your Admin account."
        );
      }

      const dashboardData = dashboardRes.ok
        ? await dashboardRes.json()
        : {};

      const usersData = usersRes.ok ? await usersRes.json() : {};
      const tuitionsData = tuitionsRes.ok
        ? await tuitionsRes.json()
        : {};
      const pendingData = pendingRes.ok
        ? await pendingRes.json()
        : {};
      const paymentsData = paymentsRes.ok
        ? await paymentsRes.json()
        : {};

      setUsers(usersData.users || []);
      setTuitions(tuitionsData.tuitions || []);
      setPendingTuitions(pendingData.tuitions || []);
      setPayments(paymentsData.payments || []);

      const stats = dashboardData.stats || dashboardData;

      setRevenue(
        paymentsRes.ok
          ? Number(paymentsData.totalRevenue || 0)
          : stats.totalRevenue ?? stats.revenue ?? dashboardData.totalRevenue ?? null
      );
    } catch (err) {
      setError(err.message || "Failed to load Admin Dashboard.");
      toast.error(err.message || "Failed to load Admin Dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleTuitionStatus = async (id, status) => {
    try {
      setProcessingId(id);
      setMessage("");

      const response = await fetch(
        `${API_URL}/tuitions/${id}/status`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update tuition.");
      }

      setMessage(data.message || `Tuition ${status} successfully.`);
      toast.success(data.message || `Tuition ${status} successfully!`);

      await fetchAdminData();
    } catch (err) {
      setMessage(err.message);
      toast.error(err.message || "Failed to update tuition.");
    } finally {
      setProcessingId("");
    }
  };

  const handleUserStatus = async (user) => {
    try {
      setProcessingId(user._id);
      setMessage("");

      const response = await fetch(
        `${API_URL}/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ isActive: !user.isActive }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update user.");
      }

      setMessage(data.message || "User status updated successfully.");
      toast.success(
        data.message ||
          `User ${user.isActive ? "deactivated" : "activated"} successfully!`
      );

      await fetchAdminData();
    } catch (err) {
      setMessage(err.message);
      toast.error(err.message || "Failed to update user.");
    } finally {
      setProcessingId("");
    }
  };

  const approvedTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus === "approved"
  );

  const rejectedTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus === "rejected"
  );

  const paidPayments = payments.filter(
    (payment) => payment.paymentStatus === "paid"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.paymentStatus === "pending"
  );

  const failedPayments = payments.filter(
    (payment) => payment.paymentStatus === "failed"
  );

  const calculatedRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const displayRevenue = revenue !== null ? revenue : calculatedRevenue;

  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: "👥",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Tuitions",
      value: tuitions.length,
      icon: "📚",
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Pending Tuitions",
      value: pendingTuitions.length,
      icon: "⏳",
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Approved Tuitions",
      value: approvedTuitions.length,
      icon: "✅",
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Rejected Tuitions",
      value: rejectedTuitions.length,
      icon: "❌",
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Total Revenue",
      value: `$${Number(displayRevenue || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: "💰",
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  const paymentStats = [
    {
      title: "Total Payments",
      value: payments.length,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Successful Payments",
      value: paidPayments.length,
      color: "bg-green-50 text-green-700",
    },
    {
      title: "Pending Payments",
      value: pendingPayments.length,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Failed Payments",
      value: failedPayments.length,
      color: "bg-red-50 text-red-700",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-lg font-medium text-gray-600">
          Loading Admin Dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center max-w-md w-full">
          <p className="text-red-600 font-medium mb-4">{error}</p>
          <button
            onClick={fetchAdminData}
            className="bg-emerald-700 text-white px-6 py-2 rounded-lg hover:bg-emerald-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-emerald-700 mb-2">
              MENTORLAGBE ADMIN PANEL
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>

            <p className="text-gray-500 mt-2">
              Manage users, monitor tuition posts, review payments and revenue.
            </p>
          </div>

          <button
            onClick={() => {
              toast.info("Refreshing dashboard data...");
              fetchAdminData();
            }}
            className="bg-emerald-700 text-white px-5 py-3 rounded-lg hover:bg-emerald-800 font-medium"
          >
            ↻ Refresh Data
          </button>
        </div>

        {message && (
          <div className="mb-6 p-4 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
            {message}
          </div>
        )}

        {/* Main Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">
                    {stat.title}
                  </p>

                  <h2 className="text-2xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </h2>
                </div>

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${stat.color}`}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Pending Tuitions */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 mb-10">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Pending Tuition Approvals
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Review and approve or reject tutor posts.
                </p>
              </div>

              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-semibold">
                {pendingTuitions.length} Pending
              </span>
            </div>
          </div>

          {pendingTuitions.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No pending tuition posts.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {pendingTuitions.map((tuition) => (
                <div
                  key={tuition._id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg">
                      {tuition.title}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-sm text-gray-600">
                      <p>📖 Subject: {tuition.subject}</p>
                      <p>🎓 Class: {tuition.classLevel}</p>
                      <p>👨‍🏫 Tutor: {tuition.tutorName}</p>
                      <p>📍 Location: {tuition.location || "Not specified"}</p>
                      <p>💰 Fee: ৳{tuition.monthlyFee}/month</p>
                      <p>📅 Days: {tuition.daysPerWeek} days/week</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() =>
                        handleTuitionStatus(tuition._id, "approved")
                      }
                      disabled={processingId === tuition._id}
                      className="bg-emerald-700 text-white px-5 py-2 rounded-lg hover:bg-emerald-800 disabled:opacity-50"
                    >
                      {processingId === tuition._id
                        ? "Processing..."
                        : "Approve"}
                    </button>

                    <button
                      onClick={() =>
                        handleTuitionStatus(tuition._id, "rejected")
                      }
                      disabled={processingId === tuition._id}
                      className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Payment Overview */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 mb-10">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">
              Payment Overview
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Monitor Pro membership payments and platform revenue.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-6">
            {paymentStats.map((stat) => (
              <div
                key={stat.title}
                className="rounded-xl border border-gray-100 p-5"
              >
                <p className="text-sm text-gray-500">{stat.title}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {stat.value}
                </p>
                <span
                  className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${stat.color}`}
                >
                  {stat.title}
                </span>
              </div>
            ))}
          </div>

          <div className="px-6 pb-6">
            <div className="rounded-xl bg-emerald-50 p-5">
              <p className="text-sm font-medium text-emerald-800">
                Total Successful Revenue
              </p>
              <p className="mt-1 text-3xl font-bold text-emerald-900">
                $
                {calculatedRevenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Calculated from successful payments only.
              </p>
            </div>
          </div>
        </section>

        {/* Payment History */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 mb-10">
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Payment History
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  View all Student and Tutor Pro subscription transactions.
                </p>
              </div>

              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-semibold">
                {payments.length} Records
              </span>
            </div>
          </div>

          {payments.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No payment records found yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Plan</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td className="p-4">
                        <p className="font-medium text-gray-900">
                          {payment.userName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {payment.userEmail}
                        </p>
                      </td>

                      <td className="p-4 capitalize text-sm text-gray-700">
                        {payment.userRole}
                      </td>

                      <td className="p-4 text-sm text-gray-700">
                        {payment.planName}
                      </td>

                      <td className="p-4 font-semibold text-gray-900">
                        {payment.currency === "USD" ? "$" : payment.currency}
                        {Number(payment.amount || 0).toFixed(2)}
                      </td>

                      <td className="p-4 text-xs text-gray-600">
                        <span className="block max-w-40 truncate" title={payment.transactionId || payment.stripeSessionId}>
                          {payment.transactionId || payment.stripeSessionId || "Not available"}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            payment.paymentStatus === "paid"
                              ? "bg-green-100 text-green-700"
                              : payment.paymentStatus === "pending"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {payment.paymentStatus}
                        </span>
                      </td>

                      <td className="p-4 text-sm text-gray-600 whitespace-nowrap">
                        {payment.createdAt
                          ? new Date(payment.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* User Management */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">
              User Management
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              View users and manage their account access.
            </p>
          </div>

          {users.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Plan</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="p-4 font-medium text-gray-900">
                        {user.name}
                      </td>

                      <td className="p-4 text-sm text-gray-600">
                        {user.email}
                      </td>

                     <td className="p-4">
  <span className="capitalize text-sm font-medium !text-gray-700">
    {user.role}
  </span>
</td>
<td className="p-4 uppercase text-sm font-medium !text-gray-700">
  {user.plan || "free"}
</td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="p-4">
                        {user.role === "admin" ? (
                          <span className="text-gray-400 text-sm">
                            Admin
                          </span>
                        ) : (
                          <button
                            onClick={() => handleUserStatus(user)}
                            disabled={processingId === user._id}
                            className={`px-3 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50 ${
                              user.isActive
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-emerald-700 hover:bg-emerald-800"
                            }`}
                          >
                            {processingId === user._id
                              ? "Processing..."
                              : user.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

