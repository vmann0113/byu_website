-- =====================================================================
--  바이유 포토스튜디오 — Supabase 스키마
--  Supabase 대시보드 → SQL Editor 에 전체 붙여넣고 [Run]
--  (여러 번 실행해도 안전하도록 작성됨)
-- =====================================================================

-- ---------- 1. 구독자 (subscribers) ----------
-- 회원가입한 매장. auth.users 와 1:1 로 연결됩니다.
create table if not exists public.subscribers (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  store_name    text not null,
  plan          text not null default 'standard',     -- standard | pro
  status        text not null default 'trial',         -- trial | active | canceled
  trial_ends_at timestamptz not null default (now() + interval '30 days'),
  next_billing  timestamptz,
  license       text not null,                          -- BYU-XXXX-XXXX-XXXX
  card_last4    text,
  created_at    timestamptz not null default now()
);

-- ---------- 2. 대여 사례 (portfolio) ----------
-- 어드민이 업로드 → 홈페이지 방문자에게 표시
create table if not exists public.portfolio (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  subtitle    text,
  category    text not null default 'social',           -- wedding | corp | popup | social
  image_url   text,                                      -- Storage public URL
  sort        int  not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- 3. 관리자 (admins) ----------
-- 여기에 등록된 auth 사용자만 어드민 권한
create table if not exists public.admins (
  id    uuid primary key references auth.users(id) on delete cascade,
  email text
);

-- =====================================================================
--  행 수준 보안 (RLS)
-- =====================================================================
alter table public.subscribers enable row level security;
alter table public.portfolio   enable row level security;
alter table public.admins      enable row level security;

-- 관리자 판별 함수
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists(select 1 from public.admins a where a.id = auth.uid());
$$;

-- ----- subscribers 정책 -----
-- 본인 행만 읽기/수정, 관리자는 전체 조회
drop policy if exists "own_or_admin_read" on public.subscribers;
create policy "own_or_admin_read" on public.subscribers
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "insert_self" on public.subscribers;
create policy "insert_self" on public.subscribers
  for insert with check (auth.uid() = id);

drop policy if exists "update_own_or_admin" on public.subscribers;
create policy "update_own_or_admin" on public.subscribers
  for update using (auth.uid() = id or public.is_admin());

-- ----- portfolio 정책 -----
-- 누구나(비로그인 포함) 게시된 사례 읽기, 쓰기는 관리자만
drop policy if exists "public_read_published" on public.portfolio;
create policy "public_read_published" on public.portfolio
  for select using (published = true or public.is_admin());

drop policy if exists "admin_write" on public.portfolio;
create policy "admin_write" on public.portfolio
  for all using (public.is_admin()) with check (public.is_admin());

-- ----- admins 정책 -----
drop policy if exists "admin_read_admins" on public.admins;
create policy "admin_read_admins" on public.admins
  for select using (public.is_admin());

-- =====================================================================
--  자동: 신규 auth 가입 시 구독자(subscribers) 행 생성
--  (이메일 확인 ON/OFF 와 무관하게 항상 생성 · RLS 우회)
-- =====================================================================
create or replace function public.gen_license()
returns text language plpgsql as $$
declare chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; r text := ''; i int;
begin
  for i in 1..12 loop
    r := r || substr(chars, floor(random()*31)::int + 1, 1);
    if i = 4 or i = 8 then r := r || '-'; end if;
  end loop;
  return 'BYU-' || r;
end; $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.subscribers (id, email, store_name, plan, status, license)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data->>'store_name', '내 매장'),
    coalesce(new.raw_user_meta_data->>'plan', 'standard'),
    'trial', public.gen_license()
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =====================================================================
--  Storage — 대여 사례 사진 버킷
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

-- 누구나 사진 읽기
drop policy if exists "portfolio_public_read" on storage.objects;
create policy "portfolio_public_read" on storage.objects
  for select using (bucket_id = 'portfolio');

-- 관리자만 업로드/삭제
drop policy if exists "portfolio_admin_write" on storage.objects;
create policy "portfolio_admin_write" on storage.objects
  for all using (bucket_id = 'portfolio' and public.is_admin())
  with check (bucket_id = 'portfolio' and public.is_admin());

-- =====================================================================
--  ★ 본인 계정을 관리자로 등록 (가입 후 1회 실행)
--  먼저 홈페이지에서 회원가입 → 아래 이메일을 본인 것으로 바꿔 실행
-- =====================================================================
-- insert into public.admins (id, email)
-- select id, email from auth.users where email = 'YOUR_EMAIL@example.com'
-- on conflict (id) do nothing;
