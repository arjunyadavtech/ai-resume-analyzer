import { NextRequest, NextResponse } from "next/server";
import { parseResume } from "@/services/parser";
import { cleanResumeText } from "@/services/cleaner";
import { extractSections } from "@/services/sectionExtractor";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    // Validate: file presence
    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Validate: file type (server-side — client dropzone check is bypassable)
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only PDF and DOCX files are supported" },
        { status: 400 }
      );
    }

    // Validate: file size (prevent reading massive files into memory)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File size must be under 5 MB" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const rawText = await parseResume(buffer, file.type);
    const cleanedText = cleanResumeText(rawText);
    const sections = extractSections(cleanedText);

    return NextResponse.json({
      success: true,
      text: cleanedText,
      sections,
    });
  } catch (error) {
    console.error("Upload route error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to process the file. Please ensure it is a valid PDF or DOCX and try again.",
      },
      { status: 500 }
    );
  }
}
