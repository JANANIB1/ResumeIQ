-- ============================================================
-- ResumeIQ — Supabase Database Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================


-- ------------------------------------------------------------
-- 1. profiles
--    1-to-1 extension of auth.users, auto-created on signup
-- ------------------------------------------------------------
create table public.profiles (
    id          uuid primary key references auth.users (id) on delete cascade,
    full_name   text,
    avatar_url  text,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

-- Auto-create a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.profiles (id, full_name, avatar_url)
    values (
        new.id,
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'avatar_url'
    );
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- Auto-update updated_at on profile edits
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger profiles_updated_at
    before update on public.profiles
    for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 2. analyses
--    One row per resume analysis. PDF is never stored here.
-- ------------------------------------------------------------
create table public.analyses (
    id                uuid primary key default gen_random_uuid(),
    user_id           uuid not null references public.profiles (id) on delete cascade,
    resume_filename   text not null,
    job_title         text not null,
    company_name      text,
    job_description   text not null,           -- stored for interview re-use
    ats_score         integer not null check (ats_score between 0 and 100),
    placement_score   integer not null check (placement_score between 0 and 100),
    executive_summary text not null,
    result_json       jsonb not null,          -- full AnalysisResult blob
    created_at        timestamptz not null default now()
);

create index analyses_user_id_created_at_idx
    on public.analyses (user_id, created_at desc);


-- ------------------------------------------------------------
-- 3. interview_sets
--    Generated question sets linked to an analysis.
-- ------------------------------------------------------------
create table public.interview_sets (
    id           uuid primary key default gen_random_uuid(),
    analysis_id  uuid not null references public.analyses (id) on delete cascade,
    user_id      uuid not null references public.profiles (id) on delete cascade,
    role         text not null,
    questions    jsonb not null,              -- array of InterviewQuestion objects
    created_at   timestamptz not null default now()
);

create index interview_sets_analysis_id_idx
    on public.interview_sets (analysis_id);

create index interview_sets_user_id_idx
    on public.interview_sets (user_id);


-- ============================================================
-- Row-Level Security
-- Users can only read/delete their own data.
-- The FastAPI backend uses the service role key which bypasses
-- RLS for all writes — no anon/user key ever touches the DB.
-- ============================================================

alter table public.profiles     enable row level security;
alter table public.analyses     enable row level security;
alter table public.interview_sets enable row level security;

-- profiles: users can read and update only their own row
create policy "profiles: owner read"
    on public.profiles for select
    using (auth.uid() = id);

create policy "profiles: owner update"
    on public.profiles for update
    using (auth.uid() = id);

-- analyses: users can read and delete only their own rows
create policy "analyses: owner read"
    on public.analyses for select
    using (auth.uid() = user_id);

create policy "analyses: owner delete"
    on public.analyses for delete
    using (auth.uid() = user_id);

-- interview_sets: users can read only their own rows
create policy "interview_sets: owner read"
    on public.interview_sets for select
    using (auth.uid() = user_id);

create policy "interview_sets: owner delete"
    on public.interview_sets for delete
    using (auth.uid() = user_id);
