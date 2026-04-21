/**
 * Normalizes raw resume text extracted from PDF/DOCX for downstream processing.
 *
 * Key fix from audit: the original `.replace(/\. /g, ".\n")` was too broad —
 * it fragmented email addresses (john.doe@gmail.com → "john.\ndoe@gmail.\ncom")
 * and URLs. The replacement uses a safe pattern that only breaks at genuine
 * sentence boundaries (lowercase char + ". " + uppercase char).
 */
export function cleanResumeText(text: string): string {
  return text
    // Remove non-ASCII / encoding artifacts
    .replace(/[^\x00-\x7F]/g, " ")

    // Fix merged camelCase words (e.g. "ReactDeveloper" → "React Developer")
    .replace(/([a-z])([A-Z])/g, "$1 $2")

    // Add space after abbreviation period before a capitalized word
    // e.g. "B.ScComputer" → "B.Sc Computer"
    .replace(/\.([A-Z][a-z])/g, ". $1")

    // Safe sentence break: only triggers on "word. Capital" patterns
    // SAFE: "john.doe" → unchanged (lowercase follows period)
    // SAFE: "v1.5 Update" → unchanged (digit precedes period)
    // BREAKS: "End. Start" → "End.\nStart" ✅ (intended)
    .replace(/([a-z])\. ([A-Z])/g, "$1.\n$2")

    // Separate digits from adjacent letters
    .replace(/([a-z])([0-9])/g, "$1 $2")
    .replace(/([0-9])([a-zA-Z])/g, "$1 $2")

    // Normalize common section headers to stand alone on their own lines
    .replace(/EDUCATION/gi, "\n\nEDUCATION\n")
    .replace(/EXPERIENCE/gi, "\n\nEXPERIENCE\n")
    .replace(/PROJECTS/gi, "\n\nPROJECTS\n")
    .replace(/SKILLS/gi, "\n\nSKILLS\n")
    .replace(/SUMMARY/gi, "\n\nSUMMARY\n")
    .replace(/OBJECTIVE/gi, "\n\nOBJECTIVE\n")
    .replace(/ACHIEVEMENTS/gi, "\n\nACHIEVEMENTS\n")
    .replace(/CERTIFICATIONS/gi, "\n\nCERTIFICATIONS\n")

    // Add line break before bullet points
    .replace(/•/g, "\n• ")

    // Normalize horizontal whitespace
    .replace(/[ \t]+/g, " ")

    // Collapse 3+ consecutive newlines to max 2
    .replace(/\n{3,}/g, "\n\n")

    .trim();
}
