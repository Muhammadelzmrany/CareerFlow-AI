export type UploadedCv = {
  id: string;
  user_id: string;
  file_name: string;
  file_url: string;
  file_type: string;
  raw_text: string;
};

export type CvParseResult = {
  user_id: string;
  uploaded_cv_id: string;
  profile: {
    personal_info: {
      name: string;
      email: string;
      phone: string;
      location: string;
    };
    education: Record<string, unknown>[];
    experience: Record<string, unknown>[];
    skills: string[];
    languages: string[];
    certifications: Record<string, unknown>[];
    projects: Record<string, unknown>[];
    target_roles: string[];
  };
};

export type CvScore = {
  overall_score: number;
  ats_score: number;
  grammar_score: number;
  design_score: number;
  skills_score: number;
  experience_score: number;
  missing_sections: string[];
  improvement_suggestions: string[];
};
