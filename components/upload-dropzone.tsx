"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import type { AnalysisResult } from "@/types/analysis";
import ResultsPanel from "@/components/results-panel";

export default function UploadDropzone({
  jobDescription,
}: {
  jobDescription: string;
}) {
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]): Promise<void> => {
      const file = acceptedFiles[0];
      if (!file) return;

      setFileName(file.name);
      setLoading(true);
      setError(null);
      setResult(null);

      try {
        // ----------------------------------------------------------------
        // STEP 1: Upload and parse the resume
        // ----------------------------------------------------------------
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadRes.json();

        if (!uploadRes.ok) {
          throw new Error(uploadData.error ?? "Upload failed. Please try again.");
        }

        // ----------------------------------------------------------------
        // STEP 2: Analyze the parsed text against the job description
        // ----------------------------------------------------------------
        const analysisRes = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: uploadData.text,
            jobDescription,
          }),
        });

        const analysisData = await analysisRes.json();

        if (!analysisRes.ok) {
          throw new Error(
            analysisData.error ?? "Analysis failed. Please try again."
          );
        }

        // ----------------------------------------------------------------
        // STEP 3: Display the result — this was the critical missing piece
        // ----------------------------------------------------------------
        setResult(analysisData as AnalysisResult);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unexpected error occurred."
        );
      } finally {
        setLoading(false);
      }
    },
    [jobDescription]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
  });

  return (
    <div>
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-black bg-neutral-50"
            : "border-neutral-300 hover:border-black"
        }`}
      >
        <input {...getInputProps()} />

        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
            <p className="text-lg text-neutral-600">Analyzing resume…</p>
            <p className="text-sm text-neutral-400">This may take a few seconds</p>
          </div>
        ) : isDragActive ? (
          <p className="text-lg font-medium">Drop your resume here…</p>
        ) : (
          <>
            <p className="text-lg font-medium">Drag & drop your resume here</p>
            <p className="text-sm text-neutral-500 mt-2">
              PDF or DOCX — max 5 MB
            </p>
            <button
              type="button"
              className="mt-6 px-5 py-2.5 rounded-xl bg-black text-white text-sm font-medium hover:opacity-90 transition"
            >
              Browse File
            </button>
          </>
        )}

        {fileName && !loading && (
          <p className="mt-4 text-sm text-neutral-500">
            Selected:{" "}
            <span className="font-medium text-black">{fileName}</span>
          </p>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Results panel — only rendered when analysis completes successfully */}
      {result && <ResultsPanel result={result} />}
    </div>
  );
}