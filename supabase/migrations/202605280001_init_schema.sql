begin;

create extension if not exists pgcrypto with schema extensions;
create extension if not exists vector with schema extensions;
create extension if not exists pg_trgm with schema extensions;

set local search_path = public, extensions;

do $$
begin
  create type public.experience_level as enum ('student', 'internship', 'entry', 'junior', 'mid', 'senior');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.work_type as enum ('onsite', 'remote', 'hybrid');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.english_level as enum ('beginner', 'intermediate', 'advanced', 'fluent');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.application_status as enum ('saved', 'applied', 'interview', 'assessment', 'offer', 'rejected', 'accepted', 'archived');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.processing_status as enum ('pending', 'processing', 'completed', 'failed');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_auth_user_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_change on auth.users;
create trigger on_auth_user_change
after insert or update of email, raw_user_meta_data on auth.users
for each row execute function public.handle_auth_user_change();

create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  college text,
  graduation_year integer check (graduation_year is null or graduation_year between 1950 and 2100),
  experience_level public.experience_level not null default 'entry',
  target_field text,
  preferred_work_type public.work_type not null default 'hybrid',
  preferred_location text,
  expected_salary integer check (expected_salary is null or expected_salary >= 0),
  english_level public.english_level not null default 'intermediate',
  skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.uploaded_cvs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  file_name text not null,
  file_url text,
  storage_path text,
  file_type text not null check (file_type in ('pdf', 'docx')),
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes > 0),
  raw_text text,
  status public.processing_status not null default 'pending',
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.master_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  uploaded_cv_id uuid not null unique references public.uploaded_cvs(id) on delete cascade,
  profile_json jsonb not null default '{}'::jsonb,
  skills text[] not null default '{}',
  education jsonb not null default '[]'::jsonb,
  experience jsonb not null default '[]'::jsonb,
  languages text[] not null default '{}',
  certifications jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  target_roles text[] not null default '{}',
  profile_embedding vector(768),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cv_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  uploaded_cv_id uuid not null unique references public.uploaded_cvs(id) on delete cascade,
  overall_score smallint not null check (overall_score between 0 and 100),
  ats_score smallint not null check (ats_score between 0 and 100),
  grammar_score smallint not null check (grammar_score between 0 and 100),
  design_score smallint not null check (design_score between 0 and 100),
  skills_score smallint not null check (skills_score between 0 and 100),
  experience_score smallint not null check (experience_score between 0 and 100),
  missing_sections text[] not null default '{}',
  improvement_suggestions text[] not null default '{}',
  report_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.career_path_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  fit_score smallint not null check (fit_score between 0 and 100),
  reason text not null,
  first_role text,
  required_skills text[] not null default '{}',
  rank smallint not null check (rank > 0),
  created_at timestamptz not null default now(),
  unique (user_id, rank)
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text not null,
  location text,
  description text not null,
  requirements text,
  skills text[] not null default '{}',
  work_type public.work_type not null default 'hybrid',
  experience_level public.experience_level not null default 'entry',
  salary_min integer check (salary_min is null or salary_min >= 0),
  salary_max integer check (salary_max is null or salary_max >= 0),
  source_name text not null default 'manual',
  source_url text not null default '',
  job_quality_score smallint not null default 80 check (job_quality_score between 0 and 100),
  quality_flags text[] not null default '{}',
  job_embedding vector(768),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (salary_min is null or salary_max is null or salary_min <= salary_max)
);

create table if not exists public.job_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  match_score smallint not null check (match_score between 0 and 100),
  skills_score smallint check (skills_score is null or skills_score between 0 and 100),
  experience_score smallint check (experience_score is null or experience_score between 0 and 100),
  location_score smallint check (location_score is null or location_score between 0 and 100),
  education_score smallint check (education_score is null or education_score between 0 and 100),
  semantic_score smallint check (semantic_score is null or semantic_score between 0 and 100),
  matched_skills text[] not null default '{}',
  missing_skills text[] not null default '{}',
  match_reasons text[] not null default '{}',
  risk_notes text[] not null default '{}',
  match_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create table if not exists public.gap_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  missing_skills text[] not null default '{}',
  learning_plan jsonb not null default '[]'::jsonb,
  readiness_score smallint not null check (readiness_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create table if not exists public.tailored_cvs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  html_content text not null,
  pdf_url text,
  pdf_storage_path text,
  template_name text not null default 'ats-basic',
  version integer not null default 1 check (version > 0),
  ai_guardrails jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, job_id, version)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  tailored_cv_id uuid references public.tailored_cvs(id) on delete set null,
  status public.application_status not null default 'saved',
  notes text not null default '',
  applied_at timestamptz,
  last_follow_up_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create index if not exists user_profiles_skills_gin_idx on public.user_profiles using gin (skills);
create index if not exists uploaded_cvs_user_created_idx on public.uploaded_cvs (user_id, created_at desc);
create index if not exists master_profiles_skills_gin_idx on public.master_profiles using gin (skills);
create index if not exists master_profiles_embedding_idx on public.master_profiles using ivfflat (profile_embedding vector_cosine_ops) with (lists = 100) where profile_embedding is not null;
create index if not exists jobs_active_created_idx on public.jobs (is_active, created_at desc);
create index if not exists jobs_skills_gin_idx on public.jobs using gin (skills);
create index if not exists jobs_title_trgm_idx on public.jobs using gin (title gin_trgm_ops);
create index if not exists jobs_company_trgm_idx on public.jobs using gin (company gin_trgm_ops);
create unique index if not exists jobs_source_url_unique_idx on public.jobs (source_url) where source_url <> '';
create index if not exists jobs_embedding_idx on public.jobs using ivfflat (job_embedding vector_cosine_ops) with (lists = 100) where job_embedding is not null;
create index if not exists job_matches_user_score_idx on public.job_matches (user_id, match_score desc);
create index if not exists gap_reports_user_created_idx on public.gap_reports (user_id, created_at desc);
create index if not exists tailored_cvs_user_created_idx on public.tailored_cvs (user_id, created_at desc);
create index if not exists applications_user_status_idx on public.applications (user_id, status, updated_at desc);

drop trigger if exists users_set_updated_at on public.users;
drop trigger if exists user_profiles_set_updated_at on public.user_profiles;
drop trigger if exists uploaded_cvs_set_updated_at on public.uploaded_cvs;
drop trigger if exists master_profiles_set_updated_at on public.master_profiles;
drop trigger if exists jobs_set_updated_at on public.jobs;
drop trigger if exists job_matches_set_updated_at on public.job_matches;
drop trigger if exists gap_reports_set_updated_at on public.gap_reports;
drop trigger if exists applications_set_updated_at on public.applications;

create trigger users_set_updated_at before update on public.users for each row execute function public.set_updated_at();
create trigger user_profiles_set_updated_at before update on public.user_profiles for each row execute function public.set_updated_at();
create trigger uploaded_cvs_set_updated_at before update on public.uploaded_cvs for each row execute function public.set_updated_at();
create trigger master_profiles_set_updated_at before update on public.master_profiles for each row execute function public.set_updated_at();
create trigger jobs_set_updated_at before update on public.jobs for each row execute function public.set_updated_at();
create trigger job_matches_set_updated_at before update on public.job_matches for each row execute function public.set_updated_at();
create trigger gap_reports_set_updated_at before update on public.gap_reports for each row execute function public.set_updated_at();
create trigger applications_set_updated_at before update on public.applications for each row execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.user_profiles enable row level security;
alter table public.uploaded_cvs enable row level security;
alter table public.master_profiles enable row level security;
alter table public.cv_scores enable row level security;
alter table public.career_path_recommendations enable row level security;
alter table public.jobs enable row level security;
alter table public.job_matches enable row level security;
alter table public.gap_reports enable row level security;
alter table public.tailored_cvs enable row level security;
alter table public.applications enable row level security;

drop policy if exists "Users can read own user row" on public.users;
drop policy if exists "Users can manage own profile" on public.user_profiles;
drop policy if exists "Users can manage own CV uploads" on public.uploaded_cvs;
drop policy if exists "Users can manage own master profiles" on public.master_profiles;
drop policy if exists "Users can manage own CV scores" on public.cv_scores;
drop policy if exists "Users can manage own career paths" on public.career_path_recommendations;
drop policy if exists "Authenticated users can read active jobs" on public.jobs;
drop policy if exists "Users can manage own job matches" on public.job_matches;
drop policy if exists "Users can manage own gap reports" on public.gap_reports;
drop policy if exists "Users can manage own tailored CVs" on public.tailored_cvs;
drop policy if exists "Users can manage own applications" on public.applications;

create policy "Users can read own user row" on public.users for select to authenticated using (auth.uid() = id);

create policy "Users can manage own profile" on public.user_profiles for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own CV uploads" on public.uploaded_cvs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own master profiles" on public.master_profiles for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own CV scores" on public.cv_scores for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own career paths" on public.career_path_recommendations for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Authenticated users can read active jobs" on public.jobs for select to authenticated using (is_active = true);
create policy "Users can manage own job matches" on public.job_matches for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own gap reports" on public.gap_reports for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own tailored CVs" on public.tailored_cvs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can manage own applications" on public.applications for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

commit;
