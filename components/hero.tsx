import Link from "next/link";

export default function Hero() {
  return (
    <section className="max-w-5xl mx-auto px-6 py-24 text-center">
      <p className="text-sm text-neutral-500 mb-4">
        AI Resume Analyzer for modern job seekers
      </p>

      <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-tight">
        Improve Your Resume.
        <br />
        Get More Interviews.
      </h1>

      <p className="mt-6 text-lg text-neutral-600 max-w-2xl mx-auto">
        Analyze ATS score, match jobs instantly, discover missing skills, and
        optimize your resume with AI.
      </p>

      <div className="mt-10 flex gap-4 justify-center">
        <Link href="/upload">
          <button className="px-6 py-3 rounded-xl bg-black text-white font-medium hover:opacity-90 transition">
            Upload Resume
          </button>
        </Link>

        <a href="#features">
          <button className="px-6 py-3 rounded-xl border border-neutral-300 hover:border-neutral-500 transition">
            See Features
          </button>
        </a>
      </div>
    </section>
  );
}
