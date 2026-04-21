"use client";

import type { AnalysisResult } from "@/types/analysis";

// ---------------------------------------------------------------------------
// Score ring — pure SVG, no charting library dependency needed for this shape
// ---------------------------------------------------------------------------

interface ScoreRingProps {
  score: number;
  color: string;
}

function ScoreRing({ score, color }: ScoreRingProps) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <svg viewBox="0 0 100 100" className="w-28 h-28" aria-hidden="true">
      {/* Background track */}
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke="#f3f4f6"
        strokeWidth="10"
      />
      {/* Filled arc */}
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
        style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
      />
      {/* Score label */}
      <text
        x="50"
        y="47"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="20"
        fontWeight="bold"
        fill={color}
      >
        {score}
      </text>
      <text x="50" y="63" textAnchor="middle" fontSize="9" fill="#9ca3af">
        / 100
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getScoreColor(score: number): string {
  if (score >= 75) return "#16a34a"; // green-600
  if (score >= 50) return "#d97706"; // amber-600
  return "#dc2626"; // red-600
}

function getScoreLabel(score: number): string {
  if (score >= 75) return "Strong Match";
  if (score >= 50) return "Moderate Match";
  if (score >= 25) return "Weak Match";
  return "Very Low Match";
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function ResultsPanel({ result }: { result: AnalysisResult }) {
  const { score, match_percentage, skills_matched, missing_skills, suggestions } =
    result;

  const color = getScoreColor(score);

  return (
    <div className="mt-10 space-y-4 border-t border-neutral-200 pt-10">
      <h2 className="text-2xl font-semibold tracking-tight">
        Analysis Results
      </h2>

      {/* ------------------------------------------------------------------ */}
      {/* Score cards row                                                       */}
      {/* ------------------------------------------------------------------ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* ATS Score ring */}
        <div className="col-span-2 md:col-span-1 border border-neutral-200 rounded-2xl p-6 flex flex-col items-center gap-2">
          <p className="text-xs text-neutral-500 uppercase tracking-widest">
            ATS Score
          </p>
          <ScoreRing score={score} color={color} />
          <p className="text-sm font-semibold" style={{ color }}>
            {getScoreLabel(score)}
          </p>
        </div>

        {/* JD Match */}
        <div className="border border-neutral-200 rounded-2xl p-6 flex flex-col justify-center">
          <p className="text-xs text-neutral-500 uppercase tracking-widest">
            JD Match
          </p>
          <p className="text-4xl font-bold mt-2">
            {match_percentage}
            <span className="text-lg font-normal text-neutral-400">%</span>
          </p>
        </div>

        {/* Matched skills count */}
        <div className="border border-neutral-200 rounded-2xl p-6 flex flex-col justify-center">
          <p className="text-xs text-neutral-500 uppercase tracking-widest">
            Matched
          </p>
          <p className="text-4xl font-bold mt-2 text-green-600">
            {skills_matched.length}
          </p>
        </div>

        {/* Missing skills count */}
        <div className="border border-neutral-200 rounded-2xl p-6 flex flex-col justify-center">
          <p className="text-xs text-neutral-500 uppercase tracking-widest">
            Missing
          </p>
          <p className="text-4xl font-bold mt-2 text-red-500">
            {missing_skills.length}
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Matched skills                                                        */}
      {/* ------------------------------------------------------------------ */}
      {skills_matched.length > 0 && (
        <div className="border border-neutral-200 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-green-700 mb-3">
            ✅ Matched Skills
          </h3>
          <div className="flex flex-wrap gap-2">
            {skills_matched.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-full text-sm bg-green-50 text-green-700 border border-green-200 capitalize"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Missing skills                                                        */}
      {/* ------------------------------------------------------------------ */}
      {missing_skills.length > 0 && (
        <div className="border border-neutral-200 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-red-700 mb-3">
            ❌ Missing Skills — Add These to Your Resume
          </h3>
          <div className="flex flex-wrap gap-2">
            {missing_skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-full text-sm bg-red-50 text-red-700 border border-red-200 capitalize"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* AI suggestions                                                        */}
      {/* ------------------------------------------------------------------ */}
      {suggestions.length > 0 && (
        <div className="border border-neutral-200 rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-3">
            💡 AI-Powered Suggestions
          </h3>
          <ul className="space-y-3">
            {suggestions.map((suggestion, i) => (
              <li
                key={i}
                className="flex gap-3 text-sm text-neutral-700 leading-relaxed"
              >
                <span
                  className="text-neutral-300 flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  →
                </span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
