"use client";

import { useState } from "react";
import { CheckCircle2, FileCheck2, FileText, Loader2, ShieldCheck, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { parseCv, uploadCv } from "@/services/cvService";
import type { CvParseResult, UploadedCv } from "@/types/cv";
import { cn } from "@/lib/utils";

const MAX_CV_SIZE_BYTES = 10 * 1024 * 1024;
type UploadPhase = "idle" | "selected" | "uploading" | "uploaded" | "parsing" | "parsed" | "error";

export default function UploadCvPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedCv, setUploadedCv] = useState<UploadedCv | null>(null);
  const [parseResult, setParseResult] = useState<CvParseResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [message, setMessage] = useState("Choose a CV file to start.");
  const [error, setError] = useState("");

  async function uploadSelectedFile(file: File | null) {
    if (!file) {
      setError("Choose a PDF or DOCX file first.");
      setPhase("error");
      return;
    }

    const validationError = validateCvFile(file);
    if (validationError) {
      setError(validationError);
      setPhase("error");
      setMessage("Upload blocked.");
      return;
    }

    setSelectedFile(file);
    setUploadedCv(null);
    setParseResult(null);
    setError("");
    setMessage("Uploading CV...");
    setPhase("uploading");
    setIsUploading(true);

    try {
      const uploaded = await uploadCv(file);
      setUploadedCv(uploaded);
      setPhase("uploaded");
      setMessage("CV uploaded and text extracted.");
    } catch (requestError) {
      setPhase("error");
      setMessage("Upload failed.");
      setError(readableError(requestError));
    } finally {
      setIsUploading(false);
    }
  }

  async function handleUpload() {
    await uploadSelectedFile(selectedFile);
  }

  async function handleParse() {
    if (!uploadedCv) {
      return;
    }

    setError("");
    setMessage("Parsing CV with Gemini...");
    setPhase("parsing");
    setIsParsing(true);

    try {
      setParseResult(await parseCv(uploadedCv.id));
      setPhase("parsed");
      setMessage("Master profile generated.");
    } catch (requestError) {
      setPhase("error");
      setMessage("Parsing failed.");
      setError(readableError(requestError));
    } finally {
      setIsParsing(false);
    }
  }

  return (
    <AppShell>
      <PageHeader eyebrow="CV Intake" title="Upload CV" description="Create the master profile used for scoring, matching, tailoring, and tracking." />
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <section
          className={cn(
            "rounded-md border border-dashed bg-white p-8 text-center shadow-soft",
            phase === "error" ? "border-danger" : phase === "uploaded" || phase === "parsed" ? "border-success" : "border-brand"
          )}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void uploadSelectedFile(event.dataTransfer.files?.[0] || null);
          }}
        >
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-md bg-brand/10 text-brand">
            {isUploading || isParsing ? <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" /> : <Upload className="h-8 w-8" aria-hidden="true" />}
          </div>
          <h2 className="mt-5 text-xl font-semibold text-ink">Drop CV file</h2>
          <p className="mt-2 text-sm text-slate-600">PDF or DOCX, up to 10 MB.</p>
          <input
            type="file"
            accept=".pdf,.docx"
            className="mt-6 max-w-full rounded-md border border-line bg-paper px-3 py-2 text-sm"
            onChange={(event) => {
              const file = event.target.files?.[0] || null;
              setPhase(file ? "selected" : "idle");
              setMessage(file ? "File selected. Upload starts now." : "Choose a CV file to start.");
              void uploadSelectedFile(file);
            }}
          />
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleUpload}
              disabled={isUploading || !selectedFile}
              className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isUploading ? "Uploading..." : "Upload CV"}
            </button>
            <button
              type="button"
              onClick={handleParse}
              disabled={isParsing || !uploadedCv}
              className="inline-flex items-center justify-center rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isParsing ? "Parsing..." : "Parse with Gemini"}
            </button>
          </div>
          <div
            className={cn(
              "mx-auto mt-4 flex max-w-2xl items-start gap-3 rounded-md border p-3 text-left text-sm",
              phase === "error"
                ? "border-danger/20 bg-danger/5 text-danger"
                : phase === "uploaded" || phase === "parsed"
                  ? "border-success/20 bg-success/5 text-success"
                  : "border-line bg-paper text-slate-600"
            )}
          >
            {isUploading || isParsing ? (
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : phase === "uploaded" || phase === "parsed" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <FileText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold">{message}</p>
              {selectedFile ? (
                <p className="mt-1 text-xs opacity-80">
                  {selectedFile.name} - {formatBytes(selectedFile.size)}
                </p>
              ) : null}
              {error ? <p className="mt-1 text-xs">{error}</p> : null}
            </div>
          </div>
          {uploadedCv ? (
            <div className="mx-auto mt-5 max-w-2xl rounded-md border border-line bg-paper p-4 text-left">
              <p className="text-sm font-semibold text-ink">{uploadedCv.file_name}</p>
              <p className="mt-1 text-xs text-slate-500">ID: {uploadedCv.id}</p>
              <p className="mt-1 text-xs text-slate-500">Extracted text: {uploadedCv.raw_text.length} characters</p>
            </div>
          ) : null}
          {parseResult ? (
            <div className="mx-auto mt-3 max-w-2xl rounded-md border border-success/20 bg-success/5 p-4 text-left">
              <p className="text-sm font-semibold text-ink">
                {parseResult.profile.personal_info.name || "Master profile generated"}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Skills: {parseResult.profile.skills.length ? parseResult.profile.skills.join(", ") : "No skills extracted"}
              </p>
            </div>
          ) : null}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["Extract text", FileText, uploadedCv ? "Done" : "Waiting"],
              ["Parse profile", FileCheck2, parseResult ? "Done" : uploadedCv ? "Ready" : "Waiting"],
              ["Store securely", ShieldCheck, uploadedCv ? "Done" : "Waiting"]
            ].map(([label, Icon, stepStatus]) => (
              <div key={label as string} className="rounded-md border border-line bg-paper p-3">
                <Icon className="mx-auto h-5 w-5 text-brand" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-ink">{label as string}</p>
                <p className="mt-1 text-xs text-slate-500">{stepStatus as string}</p>
              </div>
            ))}
          </div>
        </section>
        <aside className="space-y-4">
          <section className="rounded-md border border-line bg-white p-4 shadow-soft">
            <SectionHeader title="Upload Rules" action={<StatusBadge status="saved">MVP</StatusBadge>} />
            <ul className="space-y-3 text-sm text-slate-600">
              <li>PDF and DOCX only</li>
              <li>No frontend AI calls</li>
              <li>Original file goes to Supabase Storage</li>
              <li>Parsed data becomes the master profile</li>
            </ul>
          </section>
          <section className="rounded-md border border-line bg-white p-4 shadow-soft">
            <SectionHeader title="Recent CV" />
            <div className="rounded-md border border-line bg-paper p-3">
              <p className="text-sm font-semibold text-ink">{uploadedCv?.file_name || "No CV uploaded yet"}</p>
              <p className="mt-1 text-xs text-slate-500">
                {uploadedCv ? `${uploadedCv.raw_text.length} extracted characters` : "Upload a PDF or DOCX to start"}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}

function validateCvFile(file: File) {
  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith(".pdf") && !lowerName.endsWith(".docx")) {
    return "Only PDF or DOCX files are supported.";
  }
  if (file.size > MAX_CV_SIZE_BYTES) {
    return "CV file must be 10 MB or smaller.";
  }
  if (file.size === 0) {
    return "The selected CV file is empty.";
  }
  return "";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readableError(error: unknown) {
  if (!(error instanceof Error)) {
    return "Upload failed.";
  }

  try {
    const parsed = JSON.parse(error.message);
    if (typeof parsed.detail === "string") {
      return parsed.detail;
    }
  } catch (_parseError) {
    return error.message;
  }

  return error.message;
}
