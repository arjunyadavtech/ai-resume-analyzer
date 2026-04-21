import Link from "next/link";

export default function Navbar() {
  return (
    <header className="border-b border-neutral-200">
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="text-xl font-semibold tracking-tight hover:opacity-80 transition"
        >
          ResumeMind
        </Link>

        <div className="hidden md:flex gap-8 text-sm text-neutral-600">
          <a href="/#features" className="hover:text-black transition">
            Features
          </a>
          {/* Pricing and Dashboard pages are not yet implemented */}
          <span className="text-neutral-300 cursor-not-allowed select-none">
            Pricing
          </span>
          <span className="text-neutral-300 cursor-not-allowed select-none">
            Dashboard
          </span>
        </div>

        <Link href="/upload">
          <button className="px-4 py-2 rounded-lg bg-black text-white text-sm hover:opacity-90 transition">
            Get Started
          </button>
        </Link>
      </nav>
    </header>
  );
}
