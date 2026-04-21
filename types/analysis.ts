/**
 * Shared TypeScript types for the resume analysis pipeline.
 * Used by both the API route response and the frontend results component.
 */

export interface AnalysisResult {
  /** Blended ATS score (0–100): 80% skill match + 20% Gemini AI score */
  score: number;

  /** Percentage of JD skills found in the resume (weighted) */
  match_percentage: number;

  /** Skills present in the resume that also appear in the job description */
  skills_matched: string[];

  /** Skills required by the JD that are absent from the resume */
  missing_skills: string[];

  /** Actionable improvement suggestions from Gemini AI */
  suggestions: string[];
}
