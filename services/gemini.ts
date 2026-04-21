import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Returns a configured Gemini model instance.
 *
 * Key design decision: validation happens at *call time*, not at module import
 * time. The previous pattern (`throw` at the top level of the module) caused
 * `next build` to crash whenever GEMINI_API_KEY was absent (e.g., in CI/CD).
 */
export function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to your .env.local file."
    );
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  return genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
}