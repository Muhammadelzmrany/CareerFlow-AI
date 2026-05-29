begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('cvs', 'cvs', false, 10485760, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]),
  ('tailored-cvs', 'tailored-cvs', false, 10485760, array[
    'application/pdf'
  ])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users can read own original CV files" on storage.objects;
drop policy if exists "Users can upload own original CV files" on storage.objects;
drop policy if exists "Users can update own original CV files" on storage.objects;
drop policy if exists "Users can delete own original CV files" on storage.objects;
drop policy if exists "Users can read own tailored CV files" on storage.objects;
drop policy if exists "Users can upload own tailored CV files" on storage.objects;
drop policy if exists "Users can update own tailored CV files" on storage.objects;
drop policy if exists "Users can delete own tailored CV files" on storage.objects;

create policy "Users can read own original CV files"
on storage.objects for select to authenticated
using (
  bucket_id = 'cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can upload own original CV files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can update own original CV files"
on storage.objects for update to authenticated
using (
  bucket_id = 'cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can delete own original CV files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can read own tailored CV files"
on storage.objects for select to authenticated
using (
  bucket_id = 'tailored-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can upload own tailored CV files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'tailored-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can update own tailored CV files"
on storage.objects for update to authenticated
using (
  bucket_id = 'tailored-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'tailored-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users can delete own tailored CV files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'tailored-cvs'
  and (storage.foldername(name))[1] = auth.uid()::text
);

commit;
