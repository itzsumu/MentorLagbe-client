
import Link from "next/link";

const features = [
  {
    icon: "🎓",
    title: "Qualified Tutors",
    description:
      "Connect with skilled and experienced tutors who match your learning needs.",
  },
  {
    icon: "🔍",
    title: "Easy Tuition Search",
    description:
      "Find suitable tuition opportunities using subject, class and location filters.",
  },
  {
    icon: "🤝",
    title: "Simple Application",
    description:
      "Apply for your preferred tuition and communicate with tutors easily.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-50 via-white to-amber-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
              Your Learning Journey Starts Here
            </span>

            <h1 className="mt-6 text-4xl font-extrabold leading-tight text-gray-900 md:text-6xl">
              Find the Right Tutor for Your{" "}
              <span className="text-emerald-700">Success.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
              MentorLagbe connects students with qualified tutors.
              Discover the right tuition, apply easily and make learning
              more effective.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/tuitions"
                className="rounded-lg bg-emerald-800 px-7 py-3.5 font-semibold text-white shadow-md transition hover:bg-emerald-900"
              >
                Find a Tutor →
              </Link>

              <Link
                href="/signup"
                className="rounded-lg border border-emerald-800 px-7 py-3.5 font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                Join as a Tutor
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative w-full max-w-md rounded-3xl bg-emerald-800 p-8 text-white shadow-xl">
              <div className="text-6xl">📚</div>

              <h2 className="mt-8 text-3xl font-bold">
                Learn Better.
                <br />
                Grow Faster.
              </h2>

              <p className="mt-4 leading-7 text-emerald-100">
                The right guidance can make all the difference in your
                educational journey.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-2xl font-bold">Students</p>
                  <p className="mt-1 text-sm text-emerald-100">Find tutors</p>
                </div>

                <div className="rounded-xl bg-white/10 p-4">
                  <p className="text-2xl font-bold">Tutors</p>
                  <p className="mt-1 text-sm text-emerald-100">Share knowledge</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="font-semibold text-emerald-700">WHY MENTORLAGBE?</p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
            Everything You Need to Learn Better
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            A simple platform designed to make finding tuition and
            connecting with the right people easier.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-4xl">{feature.icon}</div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-emerald-800 px-6 py-16 text-center text-white">
        <h2 className="text-3xl font-bold md:text-4xl">
          Ready to Start Your Journey?
        </h2>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-emerald-100">
          Join MentorLagbe today and take the next step towards better
          learning and teaching opportunities.
        </p>

        <Link
          href="/signup"
          className="mt-8 inline-block rounded-lg bg-white px-8 py-3.5 font-semibold text-emerald-800 transition hover:bg-emerald-50"
        >
          Get Started Today
        </Link>
      </section>
    </main>
  );
}

