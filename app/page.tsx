import Link from "next/link";

const roles = [
  {
    href: "/login/citizen",
    label: "Citizen / Worker",
    description:
      "Register and verify your skills for employment opportunities.",
    icon: "👷",
    border: "border-blue-700",
    text: "text-blue-700",
    hover: "hover:bg-blue-700",
  },
  {
    href: "/login/officer",
    label: "Field Officer",
    description:
      "Review candidate applications and manage verification requests.",
    icon: "🏛️",
    border: "border-emerald-700",
    text: "text-emerald-700",
    hover: "hover:bg-emerald-700",
  },
  {
    href: "/login/admin",
    label: "Administrator",
    description:
      "Full portal access — override verdicts, manage officers, view statistics.",
    icon: "⚙️",
    border: "border-gray-800",
    text: "text-gray-800",
    hover: "hover:bg-gray-800",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="bg-[#1a3a6b] text-white py-3 px-6 flex items-center gap-4 shadow">
        <div className="flex flex-col leading-tight">
          <span className="text-xs tracking-widest uppercase opacity-70">
            Government of Karnataka
          </span>
          <span className="font-bold text-lg tracking-wide">NammaKelsa</span>
          <span className="text-xs opacity-60">
            Skill Verification Portal — ಕೌಶಲ್ಯ ಪರಿಶೀಲನೆ ಪೋರ್ಟಲ್
          </span>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#1a3a6b] to-[#2d5a9e] text-white py-14 px-6 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold mb-3 leading-tight">
          Welcome to NammaKelsa
        </h1>
        <p className="text-base md:text-lg opacity-80 max-w-xl mx-auto">
          The official skill verification platform for blue-collar workers in
          Karnataka. Select your role to continue.
        </p>
      </section>

      {/* Role cards */}
      <section className="flex-1 bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto grid gap-6 sm:grid-cols-3">
          {roles.map((role) => (
            <Link
              key={role.href}
              href={role.href}
              className={`group flex flex-col items-center text-center bg-white border-2 ${role.border} rounded-2xl p-8 shadow-sm hover:shadow-md transition-all`}
            >
              <span className="text-5xl mb-4">{role.icon}</span>
              <h2 className={`text-lg font-bold mb-2 ${role.text}`}>
                {role.label}
              </h2>
              <p className="text-sm text-gray-500 mb-6 flex-1">
                {role.description}
              </p>
              <span
                className={`inline-block border-2 ${role.border} ${role.text} ${role.hover} group-hover:text-white font-semibold text-sm px-5 py-2 rounded-full transition-all`}
              >
                Login
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1a3a6b] text-white text-center py-4 px-6 text-xs opacity-70">
        © 2025 Government of Karnataka · NammaKelsa Skill Verification Portal ·
        All rights reserved
      </footer>
    </main>
  );
}
