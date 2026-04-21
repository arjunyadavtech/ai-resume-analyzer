const items = [
  {
    title: "ATS Score Analysis",
    desc: "Get a precise ATS score showing how well your resume passes automated screening systems.",
  },
  {
    title: "Keyword Optimization",
    desc: "Identify and add high-impact keywords that recruiters and ATS systems prioritize.",
  },
  {
    title: "Job Match %",
    desc: "See exactly how well your resume aligns with any specific job description — instantly.",
  },
  {
    title: "AI Rewrite Suggestions",
    desc: "Receive actionable, AI-powered suggestions to strengthen every section of your resume.",
  },
  {
    title: "Skill Gap Detection",
    desc: "Pinpoint missing skills before applying and know precisely what to add to stand out.",
  },
  {
    title: "Dashboard Reports",
    desc: "Track your resume score over time and visualize improvement across applications.",
  },
];

export default function Features() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-6 py-20">
      <div className="grid md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.title}
            className="p-6 rounded-2xl border border-neutral-200 bg-white"
          >
            <h3 className="font-medium text-lg">{item.title}</h3>
            <p className="mt-2 text-sm text-neutral-500">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
