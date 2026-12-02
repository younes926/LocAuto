-- LocAuto: schéma initial Supabase (à relire et appliquer dans SQL Editor).
-- Le statut d'une annonce est toujours « pending_review » à la création.
-- L'activation publique doit être réservée à une procédure de modération maîtrisée.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('individual', 'owner')),
  created_at timestamptz not null default now()
);

create table if not exists public.account_consents (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null,
  privacy_version text not null,
  accepted_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  city text not null check (char_length(city) between 2 and 80),
  price_per_day integer not null check (price_per_day between 1 and 9999),
  category text not null check (category in ('citadine', 'suv', 'electrique')),
  seats integer not null check (seats between 2 and 9),
  image_url text,
  status text not null default 'pending_review' check (status in ('pending_review', 'active', 'rejected')),
  created_at timestamptz not null default now()
);

create or replace function public.create_locauto_user_records()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen_role text;
  accepted_on timestamptz;
begin
  chosen_role := case when new.raw_user_meta_data ->> 'account_type' = 'owner' then 'owner' else 'individual' end;
  insert into public.profiles (id, role) values (new.id, chosen_role);
  if new.raw_user_meta_data ? 'accepted_at'
     and new.raw_user_meta_data ? 'terms_version'
     and new.raw_user_meta_data ? 'privacy_version' then
    begin
      accepted_on := (new.raw_user_meta_data ->> 'accepted_at')::timestamptz;
    exception when others then
      accepted_on := now();
    end;
    insert into public.account_consents (user_id, terms_version, privacy_version, accepted_at)
    values (new.id, left(new.raw_user_meta_data ->> 'terms_version', 40), left(new.raw_user_meta_data ->> 'privacy_version', 40), accepted_on);
  end if;
  return new;
end;
$$;

revoke all on function public.create_locauto_user_records() from public, anon, authenticated;

drop trigger if exists locauto_create_user_records on auth.users;
create trigger locauto_create_user_records
after insert on auth.users
for each row execute procedure public.create_locauto_user_records();

alter table public.profiles enable row level security;
alter table public.account_consents enable row level security;
alter table public.listings enable row level security;

-- Authenticated users can only read their own profile and consent record.
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "Users read own consents" on public.account_consents;
create policy "Users read own consents" on public.account_consents for select to authenticated using (user_id = (select auth.uid()));

-- Published ads are public; owners can only read and submit their own pending ads.
drop policy if exists "Public read active listings" on public.listings;
create policy "Public read active listings" on public.listings for select to anon, authenticated using (status = 'active');
drop policy if exists "Owners read their listings" on public.listings;
create policy "Owners read their listings" on public.listings for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "Owners submit pending listings" on public.listings;
create policy "Owners submit pending listings" on public.listings for insert to authenticated
with check (
  owner_id = (select auth.uid())
  and status = 'pending_review'
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'owner')
);
drop policy if exists "Owners edit pending listings" on public.listings;
create policy "Owners edit pending listings" on public.listings for update to authenticated
using (owner_id = (select auth.uid()) and status = 'pending_review')
with check (
  owner_id = (select auth.uid())
  and status = 'pending_review'
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'owner')
);
drop policy if exists "Owners delete pending listings" on public.listings;
create policy "Owners delete pending listings" on public.listings for delete to authenticated
using (owner_id = (select auth.uid()) and status = 'pending_review');

-- No client-side policy grants public access to private profile or consent data.
