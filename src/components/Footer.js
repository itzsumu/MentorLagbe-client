
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
        {/* Brand */}
        <div>
          <Link href="/" className="text-2xl font-bold text-white">
            Mentor<span className="text-amber-500">Lagbe</span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-7 text-gray-400">
            Connecting students with qualified tutors and creating better
            learning opportunities for everyone.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 text-lg font-semibold text-white">
            Quick Links
          </h3>

          <ul className="space-y-3 text-sm">
            <li>
              <Link href="/" className="transition hover:text-amber-400">
                Home
              </Link>
            </li>

            <li>
              <Link href="/tuitions" className="transition hover:text-amber-400">
                Find Tuition
              </Link>
            </li>

            <li>
              <Link href="/login" className="transition hover:text-amber-400">
                Login
              </Link>
            </li>

            <li>
              <Link href="/signup" className="transition hover:text-amber-400">
                Sign Up
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 text-lg font-semibold text-white">
            Get in Touch
          </h3>

          <ul className="space-y-3 text-sm text-gray-400">
            <li>📍 Dhaka, Bangladesh</li>
            <li>📧 support@mentorlagbe.com</li>
            <li>🌐 MentorLagbe</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 px-6 py-5 text-center text-sm text-gray-500">
        © 2026 MentorLagbe. All rights reserved.
      </div>
    </footer>
  );
}

