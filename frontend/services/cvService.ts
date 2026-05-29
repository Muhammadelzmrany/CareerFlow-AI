import { apiFetch } from "@/services/api";
import type { CvParseResult, CvScore, UploadedCv } from "@/types/cv";

export function uploadCv(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return apiFetch<UploadedCv>("/cv/upload", {
    method: "POST",
    body: formData
  });
}

export function parseCv(cvId: string) {
  return apiFetch<CvParseResult>(`/cv/${cvId}/parse`, { method: "POST" });
}

export function getCvScore(cvId: string) {
  return apiFetch<CvScore>(`/cv/${cvId}/score`);
}
