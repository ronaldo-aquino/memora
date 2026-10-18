create table public.decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 160),
  color text not null default (
    (array['#3346D3', '#0F7B6C', '#9A5508', '#24689A', '#6B46C1', '#B23A62', '#5B6B2F'])[floor(random() * 7)::int + 1]
  ) check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index decks_user_id_created_at_idx on public.decks (user_id, created_at desc);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger decks_set_updated_at
before update on public.decks
for each row execute function public.set_updated_at();

alter table public.decks enable row level security;

create policy "Users can view their own decks"
on public.decks for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create decks for themselves"
on public.decks for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own decks"
on public.decks for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own decks"
on public.decks for delete
to authenticated
using ((select auth.uid()) = user_id);
