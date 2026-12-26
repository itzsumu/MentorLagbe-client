
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [themeLoaded, setThemeLoaded] = useState(false);

  // Load saved theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("mentorlagbe-theme");
    const isDark = savedTheme === "dark";

    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    setThemeLoaded(true);
  }, []);

  // Toggle theme
  const toggleTheme = () => {
    const newMode = !darkMode;

    setDarkMode(newMode);
    document.documentElement.classList.toggle("dark", newMode);
    localStorage.setItem(
      "mentorlagbe-theme",
      newMode ? "dark" : "light"
    );

    toast.success(
      newMode ? "Dark mode enabled" : "Light mode enabled"
    );
  };

  const { data: userSession } = { data: session };
  const user = userSession?.user;

  const role = user?.role;
  const isPro = user?.plan?.toLowerCase() === "pro";

  const profileImage = user?.image || user?.imageUrl || "";
  const userInitial = user?.name?.charAt(0)?.toUpperCase() || "U";

  const dashboardLink =
    role === "admin"
      ? "/dashboard/admin"
      : role === "tutor"
      ? "/dashboard/tutor"
      : "/dashboard/student";

  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Logout failed. Please try again.");
        return;
      }

      toast.success("Logged out successfully!");

      setMenuOpen(false);
      setProfileMenuOpen(false);

      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    } catch (err) {
      console.error("Logout Error:", err);
      toast.error(err?.message || "Something went wrong during logout.");
    }
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const ProfileAvatar = ({ size = "h-9 w-9" }) => (
    <div
      className={`${size} shrink-0 overflow-hidden rounded-full border-2 border-emerald-200 bg-emerald-100 flex items-center justify-center`}
    >
      {profileImage ? (
        <img
          src={profileImage}
          alt={user?.name || "Profile"}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="font-bold text-emerald-800">
          {userInitial}
        </span>
      )}
    </div>
  );

  const ThemeButton = ({ mobile = false }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark and light mode"
      title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 font-medium transition hover:bg-emerald-50 ${
        mobile ? "w-full" : ""
      }`}
    >
      <span className="text-lg">
        {darkMode ? "☀️" : "🌙"}
      </span>
      <span className="text-sm text-gray-700">
        {darkMode ? "Light Mode" : "Dark Mode"}
      </span>
    </button>
  );

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="shrink-0 text-2xl font-bold text-emerald-800"
        >
          Mentor<span className="text-amber-600">Lagbe</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 md:flex">
          <Link href="/" className="px-2 py-2 text-gray-700 transition hover:text-emerald-700">
            Home
          </Link>

          <Link href="/#about" className="px-2 py-2 text-gray-700 transition hover:text-emerald-700">
            About
          </Link>

          <Link href="/tuitions" className="px-2 py-2 text-gray-700 transition hover:text-emerald-700">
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

              {/* Desktop Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                  aria-expanded={profileMenuOpen}
                >
                  <ProfileAvatar />
                  <span>Hi, {user.name}</span>
                  <span className="text-xs">▼</span>
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-lg">
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="block px-4 py-3 text-sm text-gray-700 transition hover:bg-emerald-50"
                    >
                      My Profile
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="block w-full px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 font-medium text-emerald-800 transition hover:bg-emerald-50">
                Login
              </Link>

              <Link href="/signup" className="rounded-lg bg-emerald-800 px-5 py-2 font-medium text-white transition hover:bg-emerald-900">
                Sign Up
              </Link>
            </>
          )}

          {/* Desktop Theme Toggle */}
          {themeLoaded && <ThemeButton />}
        </div>

        {/* Mobile Header */}
        <div className="flex items-center gap-2 md:hidden">

          {themeLoaded && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg px-2 py-2 text-xl"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          )}

          {!isPending && user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(!profileMenuOpen);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition hover:bg-emerald-50"
                aria-expanded={profileMenuOpen}
              >
                <ProfileAvatar size="h-9 w-9" />
                <span className="max-w-[100px] truncate text-sm font-medium text-gray-700">
                  Hi, {user.name?.split(" ")[0]}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-full z-[60] mt-2 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-lg">
                  <Link
                    href="/dashboard/profile"
                    onClick={closeMenu}
                    className="block px-4 py-3 text-sm text-gray-700 transition hover:bg-emerald-50"
                  >
                    My Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="block w-full px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Hamburger */}
          <button
            onClick={() => {
              setMenuOpen(!menuOpen);
              setProfileMenuOpen(false);
            }}
            className="text-2xl text-emerald-900"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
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
                </>
              ) : (
                <>
                  <Link href="/login" onClick={closeMenu} className="text-emerald-800">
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

            {/* Mobile Theme Toggle */}
            {themeLoaded && <ThemeButton mobile />}
          </div>
        </div>
      )}
    </nav>
  );
}

