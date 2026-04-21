/**
 * Extracts named sections from a cleaned resume string.
 *
 * Key fix from audit: the original implementation iterated over a hardcoded
 * array in order and assumed sections appear in the same order in every resume.
 * This caused wrong slices when a resume listed SKILLS before EXPERIENCE.
 *
 * Fix: collect all section start positions first, sort by actual document
 * position, then slice between consecutive positions.
 */

const SECTION_NAMES = [
  "education",
  "experience",
  "projects",
  "skills",
  "achievements",
  "summary",
  "objective",
  "certifications",
] as const;

type SectionName = (typeof SECTION_NAMES)[number];

export function extractSections(text: string): Record<string, string> {
  const sections: Record<string, string> = {};
  const lowerText = text.toLowerCase();

  // Collect each section name that actually exists in the document,
  // along with the index of its first occurrence.
  const found: Array<{ name: SectionName; start: number }> = [];

  for (const section of SECTION_NAMES) {
    const idx = lowerText.indexOf(section);
    if (idx !== -1) {
      found.push({ name: section, start: idx });
    }
  }

  if (found.length === 0) return sections;

  // Sort by actual position in the document — not by the hardcoded SECTION_NAMES array order.
  found.sort((a, b) => a.start - b.start);

  // Slice text between each consecutive pair of section starts.
  for (let i = 0; i < found.length; i++) {
    const { name, start } = found[i];
    const end = i + 1 < found.length ? found[i + 1].start : text.length;
    sections[name] = text.slice(start, end).trim();
  }

  return sections;
}