export type ApplicationStatus = "saved" | "applied" | "interview" | "assessment" | "offer" | "rejected" | "accepted" | "archived";

export type Application = {
  id: string;
  user_id: string;
  job_id: string;
  tailored_cv_id: string | null;
  status: ApplicationStatus;
  notes: string;
  applied_at: string | null;
  last_follow_up_at: string | null;
};
