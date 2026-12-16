-- LineUp VR — Supabase schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query)

-- ─── Tables ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS photos (
  id           text        PRIMARY KEY,
  title        text        NOT NULL DEFAULT '',
  place        text        NOT NULL DEFAULT '',
  resolution   text        NOT NULL DEFAULT '8K',
  thumbnail    text        NOT NULL DEFAULT '',
  panorama_url text        NOT NULL DEFAULT '',
  description  text        NOT NULL DEFAULT '',
  track_url    text,
  year         integer,
  coords       jsonb,
  tags         text[],
  markers      jsonb       DEFAULT '[]',
  article      jsonb,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS videos (
  id           text        PRIMARY KEY,
  youtube_id   text        NOT NULL DEFAULT '',
  title        text        NOT NULL DEFAULT '',
  place        text        NOT NULL DEFAULT '',
  duration     text        NOT NULL DEFAULT '',
  quality      text        NOT NULL DEFAULT '4K 360°',
  thumbnail    text        NOT NULL DEFAULT '',
  video_type   text,
  year         integer,
  coords       jsonb,
  article      jsonb,
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS video_comments (
  id           text        PRIMARY KEY,
  video_id     text        NOT NULL,
  video_title  text        NOT NULL DEFAULT '',
  name         text        NOT NULL DEFAULT '',
  email        text        NOT NULL DEFAULT '',
  rating       integer     NOT NULL DEFAULT 5,
  text         text        NOT NULL DEFAULT '',
  status       text        NOT NULL DEFAULT 'pending',
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS photo_comments (
  id           text        PRIMARY KEY,
  photo_id     text        NOT NULL,
  photo_title  text        NOT NULL DEFAULT '',
  name         text        NOT NULL DEFAULT '',
  email        text        NOT NULL DEFAULT '',
  rating       integer     NOT NULL DEFAULT 5,
  text         text        NOT NULL DEFAULT '',
  status       text        NOT NULL DEFAULT 'pending',
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS video_orders (
  id           text        PRIMARY KEY,
  video_id     text        NOT NULL,
  video_title  text        NOT NULL DEFAULT '',
  name         text        NOT NULL DEFAULT '',
  email        text        NOT NULL DEFAULT '',
  phone        text        NOT NULL DEFAULT '',
  format       text        NOT NULL DEFAULT '',
  usage        text        NOT NULL DEFAULT '',
  message      text,
  status       text        NOT NULL DEFAULT 'new',
  created_at   timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS photo_orders (
  id           text        PRIMARY KEY,
  photo_id     text        NOT NULL,
  photo_title  text        NOT NULL DEFAULT '',
  name         text        NOT NULL DEFAULT '',
  email        text        NOT NULL DEFAULT '',
  phone        text        NOT NULL DEFAULT '',
  format       text        NOT NULL DEFAULT '',
  usage        text        NOT NULL DEFAULT '',
  message      text,
  status       text        NOT NULL DEFAULT 'new',
  created_at   timestamptz DEFAULT now()
);

-- ─── Disable RLS (enable + add policies for production with Supabase Auth) ──

ALTER TABLE photos          DISABLE ROW LEVEL SECURITY;
ALTER TABLE videos          DISABLE ROW LEVEL SECURITY;
ALTER TABLE video_comments  DISABLE ROW LEVEL SECURITY;
ALTER TABLE photo_comments  DISABLE ROW LEVEL SECURITY;
ALTER TABLE video_orders    DISABLE ROW LEVEL SECURITY;
ALTER TABLE photo_orders    DISABLE ROW LEVEL SECURITY;

-- ─── Storage bucket ─────────────────────────────────────────────────────────
-- Create manually in Supabase Dashboard → Storage → New bucket
--   Name  : lineup-media
--   Public: ✓ (checked)
--
-- Folder structure:
--   panoramas/{photoId}           — 360° panorama images
--   thumbnails/photo-{photoId}    — photo thumbnails
--   thumbnails/video-{videoId}    — video thumbnails
--   tracks/{photoId}              — audio ambient tracks
