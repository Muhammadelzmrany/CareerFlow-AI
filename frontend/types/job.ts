export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string;
  skills: string[];
  work_type: string;
  experience_level: string;
  salary_min: number | null;
  salary_max: number | null;
  source_name: string;
  source_url: string;
  job_quality_score: number;
};

export type JobMatch = {
  user_id: string;
  job_id: string;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  match_reasons: string[];
  risk_notes: string[];
};
