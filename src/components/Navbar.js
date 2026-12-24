
"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const user = session?.user;
  const role = user?.role;
  const isPro = user?.plan?.toLowerCase() === "pro";

  const dashboardLink =
    role === "admin"
      ? "/dashboard/admin"
      : role === "tutor"
      ? "/dashboard/tutor"
      : "/dashboard/student";

  const handleLogout = async () => {
    await authClient.signOut();
    setMenuOpen(false);
    window.location.href = "/";
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link
          href="/"
          onClick={closeMenu}
          className="shrink-0 text-2xl font-bold text-emerald-800"
        >
          Mentor<span className="text-amber-600">Lagbe</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/"
            className="px-2 py-2 text-gray-700 transition hover:text-emerald-700"
          >
            Home
          </Link>

          <Link
            href="/#about"
            className="px-2 py-2 text-gray-700 transition hover:text-emerald-700"
          >
            About
          </Link>

          <Link
            href="/tuitions"
            className="px-2 py-2 text-gray-700 transition hover:text-emerald-700"
          >
            Find Tuition
          </Link>

          {isPending ? (
            <span className="px-2 text-sm text-gray-500">Loading...</span>
          ) : user ? (
            <>
              <Link
                href={dashboardLink}
                className="rounded-lg px-3 py-2 font-medium text-emerald-800 transition hover:bg-emerald-50"
              >
                Dashboard
              </Link>

              {(role === "student" || role === "tutor") && (
                isPro ? (
                  <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">
                    ✓ Pro Member
                  </span>
                ) : (
                  <Link
                    href="/pricing"
                    className="rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white transition hover:bg-amber-600"
                  >
                    ★ Upgrade to Pro
                  </Link>
                )
              )}

              <span className="whitespace-nowrap px-2 text-sm text-gray-600">
                Hi, {user.name}
              </span>

              <button
                onClick={handleLogout}
                className="whitespace-nowrap rounded-lg bg-emerald-800 px-4 py-2 font-medium text-white transition hover:bg-emerald-900"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 font-medium text-emerald-800 transition hover:bg-emerald-50"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="rounded-lg bg-emerald-800 px-5 py-2 font-medium text-white transition hover:bg-emerald-900"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl text-emerald-900 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-gray-200 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <Link href="/" onClick={closeMenu} className="text-gray-700">
              Home
            </Link>

            <Link href="/#about" onClick={closeMenu} className="text-gray-700">
              About
            </Link>

            <Link href="/tuitions" onClick={closeMenu} className="text-gray-700">
              Find Tuition
            </Link>

            {!isPending && (
              user ? (
                <>
                  <Link
                    href={dashboardLink}
                    onClick={closeMenu}
                    className="font-medium text-emerald-800"
                  >
                    Dashboard
                  </Link>

                  {role === "student" && (
                    <>
                      <Link
                        href="/dashboard/student/applications"
                        onClick={closeMenu}
                        className="font-medium text-emerald-800"
                      >
                        My Applications
                      </Link>

                      <Link
                        href="/dashboard/student/bookmarks"
                        onClick={closeMenu}
                        className="font-medium text-emerald-800"
                      >
                        My Bookmarks
                      </Link>
                    </>
                  )}

                  {(role === "student" || role === "tutor") && (
                    isPro ? (
                      <span className="font-semibold text-emerald-800">
                        ✓ Pro Member
                      </span>
                    ) : (
                      <Link
                        href="/pricing"
                        onClick={closeMenu}
                        className="w-fit rounded-lg bg-amber-500 px-4 py-2 font-semibold text-white"
                      >
                        ★ Upgrade to Pro
                      </Link>
                    )
                  )}

                  <span className="text-sm text-gray-600">
                    Hi, {user.name}
                  </span>

                  <button
                    onClick={handleLogout}
                    className="rounded-lg bg-emerald-800 px-4 py-2 text-white"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="text-emerald-800"
                  >
                    Login
                  </Link>

                  <Link
                    href="/signup"
                    onClick={closeMenu}
                    className="rounded-lg bg-emerald-800 px-4 py-2 text-center text-white"
                  >
                    Sign Up
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
