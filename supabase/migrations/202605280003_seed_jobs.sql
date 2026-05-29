begin;

insert into public.jobs (
  title,
  company,
  location,
  description,
  requirements,
  skills,
  work_type,
  experience_level,
  salary_min,
  salary_max,
  source_name,
  source_url,
  job_quality_score,
  quality_flags
)
select *
from (
  values
    (
      'Junior Accountant',
      'Nile Finance',
      'Cairo',
      'Entry-level accounting role focused on reporting, reconciliation, and daily finance operations.',
      'Excel basics, accounting fundamentals, attention to detail, and clear communication.',
      array['Excel', 'Accounting', 'Communication'],
      'hybrid'::public.work_type,
      'entry'::public.experience_level,
      8000,
      12000,
      'manual',
      'https://example.com/jobs/nile-finance-junior-accountant',
      86,
      array['clear_company', 'clear_requirements', 'salary_listed']
    ),
    (
      'Sales Coordinator',
      'Delta Trade',
      'Giza',
      'Coordinate sales operations, prepare reports, update CRM records, and follow up with clients.',
      'Good English, Excel, CRM familiarity, and strong written communication.',
      array['Excel', 'CRM', 'Reporting', 'Communication'],
      'onsite'::public.work_type,
      'entry'::public.experience_level,
      7000,
      11000,
      'manual',
      'https://example.com/jobs/delta-trade-sales-coordinator',
      82,
      array['clear_company', 'clear_requirements']
    ),
    (
      'HR Assistant',
      'Cairo People Ops',
      'Cairo',
      'Support recruitment coordination, employee records, onboarding logistics, and HR reporting.',
      'Recruitment basics, Excel, confidentiality, organization, and communication skills.',
      array['Recruitment', 'Excel', 'HR Operations', 'Communication'],
      'hybrid'::public.work_type,
      'internship'::public.experience_level,
      6000,
      9000,
      'manual',
      'https://example.com/jobs/cairo-people-ops-hr-assistant',
      79,
      array['clear_company', 'entry_friendly']
    )
) as seed_jobs (
  title,
  company,
  location,
  description,
  requirements,
  skills,
  work_type,
  experience_level,
  salary_min,
  salary_max,
  source_name,
  source_url,
  job_quality_score,
  quality_flags
)
on conflict (source_url) where source_url <> '' do update
set
  title = excluded.title,
  company = excluded.company,
  location = excluded.location,
  description = excluded.description,
  requirements = excluded.requirements,
  skills = excluded.skills,
  work_type = excluded.work_type,
  experience_level = excluded.experience_level,
  salary_min = excluded.salary_min,
  salary_max = excluded.salary_max,
  source_name = excluded.source_name,
  job_quality_score = excluded.job_quality_score,
  quality_flags = excluded.quality_flags,
  updated_at = now();

commit;
