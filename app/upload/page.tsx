"use client";

import { useState } from "react";
import Navbar from "@/components/navbar";
import UploadDropzone from "@/components/upload-dropzone";

export default function UploadPage() {
  const [jobDescription, setJobDescription] = useState("");

  return (
    <main className="min-h-screen bg-white text-black">
      <Navbar />

      <section className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-semibold tracking-tight">
          Upload Your Resume
        </h1>

        <p className="mt-3 text-neutral-600">
          Paste a job description and upload your resume for an instant ATS
          score analysis.
        </p>

        <div className="mt-8">
          <label
            htmlFor="job-description"
            className="block text-sm font-medium text-neutral-700"
          >
            Job Description{" "}
            <span className="font-normal text-neutral-400">
              (optional but recommended)
            </span>
          </label>

          <textarea
            id="job-description"
            placeholder="Paste the full job description here…"
            className="w-full border border-neutral-300 p-4 rounded-xl mt-2 min-h-[120px] resize-y focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <div className="mt-8">
          <UploadDropzone jobDescription={jobDescription} />
        </div>
      </section>
    </main>
  );
}