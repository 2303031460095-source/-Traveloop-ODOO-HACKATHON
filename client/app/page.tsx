import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <div className="container-max py-12">
        <div className="glass rounded-3xl p-8 shadow-2xl shadow-indigo-500/20">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                Traveloop
              </h1>
              <p className="mt-3 text-slate-300 max-w-2xl">
                Personalized travel planning made easy. Create trips, plan stops, track budgets, manage packing lists,
                and share read-only itineraries.
              </p>
              <div className="mt-6 flex gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-3xl bg-brand-500 hover:bg-brand-600 transition font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-3xl glass hover:bg-white/10 transition font-semibold"
                >
                  Signup
                </Link>
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 border border-white/10 p-6">
              <h2 className="text-xl font-bold">What you can do</h2>
              <ul className="mt-3 text-slate-200 space-y-2">
                <li>• Build itineraries with drag & drop</li>
                <li>• Track budgets with charts</li>
                <li>• Maintain packing checklists</li>
                <li>• Save journals and notes</li>
                <li>• Share public trip URLs</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-slate-400">
          Hackathon-ready architecture • production-ready code structure
        </div>
      </div>
    </div>
  );
}

