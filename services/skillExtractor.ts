/**
 * Keyword-based skill extraction from resume/JD text.
 *
 * SKILL_DB is a module-level constant to avoid re-allocation on every
 * function call (was previously declared inside the function body).
 * The list has been expanded from 31 → 50+ skills for better coverage.
 */
const SKILL_DB = [
  // Languages
  "javascript",
  "typescript",
  "python",
  "java",
  "c++",
  "c#",
  "go",
  "rust",
  "php",
  "ruby",
  "swift",
  "kotlin",

  // Web / Frontend
  "react",
  "next.js",
  "vue",
  "angular",
  "svelte",
  "html",
  "css",
  "tailwind",
  "graphql",

  // Backend / Frameworks
  "node.js",
  "express",
  "django",
  "fastapi",
  "flask",
  "spring boot",
  "laravel",
  ".net",

  // Databases
  "mongodb",
  "mysql",
  "postgresql",
  "sqlite",
  "redis",
  "firebase",
  "supabase",

  // Cloud & DevOps
  "aws",
  "gcp",
  "azure",
  "docker",
  "kubernetes",
  "git",
  "linux",
  "ci/cd",

  // AI / ML
  "machine learning",
  "deep learning",
  "tensorflow",
  "pytorch",
  "svm",

  // CS Fundamentals
  "data structures",
  "algorithms",
  "dbms",
  "os",
  "oops",

  // Practices
  "rest api",
  "microservices",
  "agile",
] as const;

export function extractSkills(text: string): string[] {
  // Normalize common variations before matching
  const normalized = text
    .toLowerCase()
    .replace(/react\.?\s*js/gi, "react")
    .replace(/node\.?\s*js/gi, "node.js")
    .replace(/mongo\s*db/gi, "mongodb")
    .replace(/my\s*sql/gi, "mysql")
    .replace(/post\s*gres(?:ql)?/gi, "postgresql")
    // Keep: letters, digits, +, ., /, # (needed for c++, c#, .net, ci/cd, next.js)
    .replace(/[^a-z0-9+./#\s]/g, " ");

  const found = new Set<string>();

  for (const skill of SKILL_DB) {
    if (normalized.includes(skill)) {
      found.add(skill);
    }
  }

  return Array.from(found);
}
