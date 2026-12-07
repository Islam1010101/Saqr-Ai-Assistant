-- Add isolated, per-period librarian preparation requests.
-- The existing library_schedule table and its booking policies are not modified.
create table if not exists public.library_slot_requests (
  slot_id text primary key references public.library_schedule(id) on delete cascade,
  teacher_id text not null,
  teacher_name text not null,
  day text not null,
  period smallint not null check (period between 1 and 8),
  subject text not null default '',
  grade text not null default '',
  request_details text not null check (length(btrim(request_details)) between 3 and 2000),
  status text not null default 'pending' check (status in ('pending','preparing','ready')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists library_slot_requests_status_created_idx
  on public.library_slot_requests(status, created_at desc);
create index if not exists library_slot_requests_teacher_idx
  on public.library_slot_requests(teacher_id, created_at desc);

alter table public.library_slot_requests enable row level security;
revoke all on public.library_slot_requests from anon, authenticated;
grant select, insert, update on public.library_slot_requests to authenticated;

drop policy if exists "EFIPS teachers and admins read library slot requests" on public.library_slot_requests;
create policy "EFIPS teachers and admins read library slot requests"
on public.library_slot_requests for select to authenticated
using (
  (select efips_private.current_school_identity())->>'role' = 'admin'
  or teacher_id = ((select efips_private.current_school_identity())->>'teacher_id')
);

drop policy if exists "EFIPS teachers create own library slot requests" on public.library_slot_requests;
create policy "EFIPS teachers create own library slot requests"
on public.library_slot_requests for insert to authenticated
with check (
  (select efips_private.current_school_identity())->>'role' = 'teacher'
  and teacher_id = ((select efips_private.current_school_identity())->>'teacher_id')
  and exists (
    select 1 from public.library_schedule s
    where s.id = slot_id and s.user_id = teacher_id
  )
);

drop policy if exists "EFIPS teachers edit pending own library slot requests" on public.library_slot_requests;
create policy "EFIPS teachers edit pending own library slot requests"
on public.library_slot_requests for update to authenticated
using (
  (select efips_private.current_school_identity())->>'role' = 'teacher'
  and teacher_id = ((select efips_private.current_school_identity())->>'teacher_id')
  and status = 'pending'
)
with check (
  (select efips_private.current_school_identity())->>'role' = 'teacher'
  and teacher_id = ((select efips_private.current_school_identity())->>'teacher_id')
  and status = 'pending'
);

drop policy if exists "EFIPS admins manage library slot requests" on public.library_slot_requests;
create policy "EFIPS admins manage library slot requests"
on public.library_slot_requests for all to authenticated
using ((select efips_private.current_school_identity())->>'role' = 'admin')
with check ((select efips_private.current_school_identity())->>'role' = 'admin');
