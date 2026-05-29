export type UserProfile = {
  id: string;
  user_id: string;
  college: string;
  graduation_year: number | null;
  experience_level: string;
  target_field: string;
  preferred_work_type: string;
  preferred_location: string;
  expected_salary: number | null;
  english_level: string;
  skills: string[];
};
