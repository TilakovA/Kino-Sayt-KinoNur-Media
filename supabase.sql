-- ==========================================================
-- KinoNur: Supabase jadvallari va ruxsatlari.
-- Supabase'da SQL Editor'ni oching, shu faylni to'liq qo'ying va "Run" bosing.
-- Qayta ishga tushirsa ham xato bermaydi.
-- ==========================================================

-- Adminlar ro'yxati: faqat shu ro'yxatdagilar kino qo'sha oladi
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;

drop policy if exists "admin o'z yozuvini ko'radi" on public.admins;
create policy "admin o'z yozuvini ko'radi" on public.admins
  for select to authenticated using (user_id = auth.uid());

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create table if not exists public.films (
  id          text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  nom         text not null check (char_length(nom) between 1 and 200),
  janr        text not null,
  yil         int  not null check (yil between 1888 and 2100),
  til         text not null default '',
  davomiyligi int  check (davomiyligi between 1 and 1000),
  holat       text not null default 'aktiv' check (holat in ('aktiv', 'tez-kunda', 'qoralama')),
  tavsif      text not null default '',
  poster      text not null default '',
  video       jsonb,
  youtube     text not null default '',
  hero        boolean not null default false,
  hafta       boolean not null default false,
  fayllar     jsonb not null default '[]',   -- yuklangan fayllar: [{path, url, size}]
  yaratilgan  timestamptz not null default now(),
  yangilangan timestamptz not null default now()
);
alter table public.films enable row level security;

drop policy if exists "hamma ko'radi (qoralamadan tashqari)" on public.films;
create policy "hamma ko'radi (qoralamadan tashqari)" on public.films
  for select to anon, authenticated using (holat <> 'qoralama' or public.is_admin());

drop policy if exists "admin qo'shadi" on public.films;
create policy "admin qo'shadi" on public.films
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admin o'zgartiradi" on public.films;
create policy "admin o'zgartiradi" on public.films
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin o'chiradi" on public.films;
create policy "admin o'chiradi" on public.films
  for delete to authenticated using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.films to anon, authenticated;
grant insert, update, delete on public.films to authenticated;
grant select on public.admins to authenticated;

-- Poster va kichik videolar uchun fayl ombori (bitta fayl 50 MB gacha)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: admin ko'radi" on storage.objects;
create policy "media: admin ko'radi" on storage.objects
  for select to authenticated using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media: admin yuklaydi" on storage.objects;
create policy "media: admin yuklaydi" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media: admin o'chiradi" on storage.objects;
create policy "media: admin o'chiradi" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());
