import mammoth from "mammoth";
import PDFParser from "pdf2json";

/**
 * Parse a PDF buffer into a plain text string.
 *
 * pdf2json internally uses a PDF.js browser worker which doesn't exist in
 * Node.js. It emits several harmless console.warn messages on every parse:
 *   - "Setting up fake worker."
 *   - "Unsupported: field.type of Link"
 *   - "NOT valid form element"
 *
 * We suppress console.warn for the duration of the parse and restore it
 * immediately after (in both success and error paths) to keep server logs clean.
 */
function parsePdf(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    // Suppress noisy pdf2json browser-worker warnings in Node.js context.
    // IMPORTANT: must be set BEFORE `new PDFParser()` — the warnings fire
    // from the constructor, not from the parse events.
    const originalWarn = console.warn;
    console.warn = () => {};

    const pdfParser = new PDFParser();

    pdfParser.on("pdfParser_dataError", (err) => {
      console.warn = originalWarn; // restore before rejecting
      reject(err);
    });

    pdfParser.on("pdfParser_dataReady", (pdfData) => {
      console.warn = originalWarn; // restore before resolving

      let text = "";

      for (const page of pdfData.Pages) {
        for (const item of page.Texts) {
          for (const run of item.R) {
            try {
              text += decodeURIComponent(run.T) + " ";
            } catch {
              text += run.T + " ";
            }
          }
        }

        text += "\n";
      }

      resolve(text);
    });

    pdfParser.parseBuffer(buffer);
  });
}

export async function parseResume(
  fileBuffer: Buffer,
  fileType: string
): Promise<string> {
  if (fileType === "application/pdf") {
    return parsePdf(fileBuffer);
  }

  if (
    fileType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return result.value;
  }

  throw new Error(`Unsupported file type: ${fileType}`);
}
