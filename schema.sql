-- Suggested PostgreSQL schema for the production version.
-- This is a blueprint; it is not connected to the static v1 prototype.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'listener' check (role in ('listener','contributor','admin')),
  created_at timestamptz not null default now()
);

create table public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_am text,
  biography text,
  image_url text,
  country text default 'Ethiopia',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.genres (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  name_am text
);

create table public.languages (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text
);

create table public.albums (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references public.artists(id) on delete set null,
  title text not null,
  release_date date,
  cover_url text,
  created_at timestamptz not null default now()
);

create table public.music_sources (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  source_url text not null unique,
  provider_content_id text,
  embed_url text,
  attribution text,
  checked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.songs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist_id uuid references public.artists(id) on delete set null,
  album_id uuid references public.albums(id) on delete set null,
  genre_id uuid references public.genres(id) on delete set null,
  language_id uuid references public.languages(id) on delete set null,
  source_id uuid not null references public.music_sources(id) on delete restrict,
  release_date date,
  cover_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','removed')),
  submitted_by uuid references public.profiles(id) on delete set null,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  search_document tsvector generated always as (
    to_tsvector('simple', coalesce(title,''))
  ) stored
);

create index songs_status_idx on public.songs(status);
create index songs_artist_idx on public.songs(artist_id);
create index songs_search_idx on public.songs using gin(search_document);

create table public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.playlist_songs (
  playlist_id uuid references public.playlists(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, song_id)
);

create table public.favorites (
  user_id uuid references public.profiles(id) on delete cascade,
  song_id uuid references public.songs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, song_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references public.profiles(id) on delete set null,
  proposed_title text not null,
  proposed_artist text,
  source_url text not null,
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  song_id uuid references public.songs(id) on delete set null,
  source_url text,
  reporter_email text,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open','reviewing','resolved')),
  created_at timestamptz not null default now()
);

-- Production note: enable RLS on all user-facing tables and add policies.
-- Only server-side admin claims should be allowed to approve/reject songs.
