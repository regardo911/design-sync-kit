-- RLS policies for the bookings table — Chapter 9. Reference you run against your
-- own Supabase project in the SQL editor. Build the lock before you build the door.
-- Created in SQL means RLS is OFF until you enable it: assume off, then verify.

-- 1. The table.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  party_size int not null,
  booked_for timestamptz not null,
  created_at timestamptz default now()
);

-- 2. Lock the door. Created in SQL, so RLS is OFF until this runs.
alter table public.bookings enable row level security;

-- 3. Enabling RLS alone denies everything. You need a policy.
create policy "Diners see only their own bookings."
on public.bookings
for select
using ( (select auth.uid()) = user_id );

create policy "Diners create bookings only as themselves."
on public.bookings
for insert
with check ( (select auth.uid()) = user_id );

-- The (select auth.uid()) wrapper is deliberate and correct: it is NOT a redundant
-- subquery you can simplify away. Dropping it makes Postgres re-evaluate the function
-- once per row, which is the performance trap. The column is user_id, not id. Enabling
-- RLS with no policy denies everyone, including the owner.
