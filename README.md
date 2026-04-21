# 🚀 ResumeMind — AI Resume Analyzer

**ResumeMind** is an AI-powered resume analysis system that simulates how Applicant Tracking Systems (ATS) evaluate candidates.

It scores resumes, detects skill gaps against job descriptions, and generates actionable AI-driven improvements to increase interview conversion rates.

---

## 🔍 Problem

Most resumes are rejected before reaching a recruiter due to ATS filtering.

Key failure points:
- Poor keyword alignment  
- Missing relevant skills  
- Weak impact statements  
- Inconsistent structure  

ResumeMind reverse-engineers this process and provides a **data-backed optimization strategy**.

---

## ⚡ Features

- **ATS Score Engine**  
  Quantifies resume quality using structured scoring logic

- **Skill Gap Detection**  
  Compares resume with job descriptions to identify missing and matched skills

- **AI Rewrite Suggestions**  
  Uses Google Gemini to improve bullet points and add measurable impact

- **Resume Parsing**  
  Supports:
  - PDF (`pdf2json`)
  - DOCX (`mammoth`)

- **Hybrid Processing**  
  Client-side validation + server-side AI and scoring pipeline

---

## 🧱 Tech Stack

**Frontend**
- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4

**Backend**
- Next.js API Route Handlers
- Modular services:
  - `skillExtractor`
  - `scoringEngine`
  - `suggestionGenerator`

**AI**
- Google Gemini API (`@google/generative-ai`)

**Parsing**
- `pdf2json`
- `mammoth`

**Database (Planned)**
- Prisma ORM

---

## 🧠 System Flow

Upload Resume
↓
Parse (PDF/DOCX)
↓
Extract Text
↓
Skill Extraction
↓
Job Description Matching
↓
ATS Scoring
↓
AI Suggestions
↓
Final Report

---

---

## 📸 Demo

### Input
- Resume (PDF/DOCX)
- Job Description

### Output
```json
{
  "score": 62,
  "skillsMatched": ["JavaScript", "React", "CSS"],
  "missingSkills": ["TypeScript", "Tailwind", "HTML"],
  "suggestions": [
    "Add measurable achievements",
    "Improve project descriptions",
    "Include missing skills"
  ]
}

## 🛠️ Setup

### Prerequisites
- Node.js (v18+)
- Gemini API Key

### Installation

```bash
git clone <your-repo-url>
cd ai-resume-analyzer
npm install
