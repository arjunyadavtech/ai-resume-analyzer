import { NextResponse } from "next/server";
import { extractSkills } from "@/services/skillExtractor";
import { getGeminiModel } from "@/services/gemini";
import type { AnalysisResult } from "@/types/analysis";

// Prevent oversized prompts from being sent to Gemini
const MAX_TEXT_LENGTH = 15_000;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Normalize a skill string for consistent comparison.
 * "React.js" → "react", "Node.js" → "node", "TypeScript" → "typescript"
 */
function normalizeSkill(skill: string): string {
  return skill
    .toLowerCase()
    .replace(/\.js$/, "") // strip trailing ".js" so "node.js" → "node", "react.js" → "react"
    .replace(/\s+/g, "")
    .trim();
}

/**
 * Assign an importance weight to a skill for scoring.
 * Accepts an already-normalized skill string.
 */
function getSkillWeight(normalizedSkill: string): number {
  const high = [
    "react",
    "javascript",
    "typescript",
    "node",
    "python",
    "java",
    "c++",
  ];
  const medium = [
    "html",
    "css",
    "mongodb",
    "mysql",
    "postgresql",
    "docker",
    "aws",
  ];
  const low = ["git", "linux"];

  if (high.includes(normalizedSkill)) return 10;
  if (medium.includes(normalizedSkill)) return 6;
  if (low.includes(normalizedSkill)) return 3;
  return 1;
}

/**
 * Extract the first JSON object from a string that may contain markdown fences
 * or surrounding prose (common Gemini output pattern).
 */
function extractJSON(text: string): Record<string, unknown> {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON object found in AI response");
  return JSON.parse(match[0]);
}

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, jobDescription } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Missing resume text" },
        { status: 400 }
      );
    }

    // Truncate to avoid overly large Gemini prompts (and reduce API cost)
    const safeText = text.slice(0, MAX_TEXT_LENGTH);
    const safeJD = (typeof jobDescription === "string" ? jobDescription : "").slice(
      0,
      MAX_TEXT_LENGTH
    );

    // =========================================================================
    // STEP 1: Extract skills from resume and job description
    // =========================================================================
    const resumeSkills = extractSkills(safeText.toLowerCase());
    const jdSkills = extractSkills(safeJD.toLowerCase());

    // =========================================================================
    // STEP 2: Match skills
    // =========================================================================
    const normalizedResume = resumeSkills.map(normalizeSkill);
    const normalizedJD = jdSkills.map(normalizeSkill);

    const matched = resumeSkills.filter((skill) =>
      normalizedJD.includes(normalizeSkill(skill))
    );

    const missing = jdSkills.filter(
      (skill) => !normalizedResume.includes(normalizeSkill(skill))
    );

    // =========================================================================
    // STEP 3: Weighted skill score
    // BUG FIX: normalize the skill BEFORE passing to getSkillWeight.
    // Previously, "node.js" was passed as-is → weight lookup missed it because
    // the weight table holds "node" (without .js).
    // =========================================================================
    let totalWeight = 0;
    let matchedWeight = 0;

    for (const skill of jdSkills) {
      const nSkill = normalizeSkill(skill);
      const weight = getSkillWeight(nSkill);
      totalWeight += weight;

      if (normalizedResume.includes(nSkill)) {
        matchedWeight += weight;
      }
    }

    const matchPercentage = totalWeight
      ? Math.round((matchedWeight / totalWeight) * 100)
      : 0;

    // =========================================================================
    // STEP 4: Gemini AI review — score + suggestions
    // Falls back to rule-based suggestions if Gemini fails.
    // =========================================================================
    let suggestions: string[] = [];
    let aiScore = 50;

    try {
      const prompt = `You are a senior ATS resume reviewer.

Return ONLY valid JSON — no markdown fences, no prose outside the JSON:

{
  "score": <integer 0-100>,
  "suggestions": [<string>, ...]
}

Guidelines:
- Be specific and actionable
- Mention exact missing technologies if relevant
- Suggest concrete improvements for bullet points and project descriptions
- Avoid generic advice like "tailor your resume"

Resume Skills: ${JSON.stringify(resumeSkills)}
Matched Skills: ${JSON.stringify(matched)}
Missing Skills: ${JSON.stringify(missing)}

Resume:
${safeText}

Job Description:
${safeJD || "No job description provided. Review for general ATS best practices."}`;

      const model = getGeminiModel();
      const geminiResult = await model.generateContent(prompt);

      const rawText =
        geminiResult.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
        "";

      let parsed: Record<string, unknown>;

      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = extractJSON(rawText);
      }

      aiScore = typeof parsed.score === "number" ? parsed.score : 50;
      suggestions = Array.isArray(parsed.suggestions)
        ? (parsed.suggestions as string[])
        : [];
    } catch (err) {
      // Gemini failed — fall back to rule-based suggestions so the user still
      // receives a useful response rather than an error page.
      console.error("Gemini analysis error:", err);

      suggestions = [
        missing.length
          ? `Add these missing skills to your resume: ${missing.join(", ")}.`
          : "Your skills align well with the job description.",
        "Quantify your achievements with metrics (e.g., 'reduced load time by 40%').",
        "Ensure each bullet point starts with a strong action verb.",
        "Tailor your resume summary to mirror the target role's language.",
      ];
    }

    // =========================================================================
    // STEP 5: Final blended score — 80% weighted skill match, 20% AI opinion
    // =========================================================================
    const finalScore = Math.round(matchPercentage * 0.8 + aiScore * 0.2);

    const result: AnalysisResult = {
      score: finalScore,
      match_percentage: matchPercentage,
      skills_matched: matched,
      missing_skills: missing,
      suggestions,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analyze route error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
