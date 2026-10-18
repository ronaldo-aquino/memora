create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  deck_id uuid not null references public.decks (id) on delete cascade,
  front text not null check (char_length(btrim(front)) between 1 and 300),
  back text not null check (char_length(btrim(back)) between 1 and 500),
  state text not null default 'new' check (state in ('new', 'learning', 'review', 'relearning')),
  due timestamptz not null default now(),
  stability double precision not null default 0 check (stability >= 0),
  difficulty double precision not null default 0 check (difficulty >= 0),
  scheduled_days integer not null default 0 check (scheduled_days >= 0),
  learning_steps integer not null default 0 check (learning_steps >= 0),
  reps integer not null default 0 check (reps >= 0),
  lapses integer not null default 0 check (lapses >= 0),
  last_review timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index cards_deck_id_created_at_idx on public.cards (deck_id, created_at);
create index cards_user_id_due_idx on public.cards (user_id, due);

create trigger cards_set_updated_at
before update on public.cards
for each row execute function public.set_updated_at();

alter table public.cards enable row level security;

create policy "Users can view their own cards"
on public.cards for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can add cards to their own decks"
on public.cards for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.decks where decks.id = deck_id and decks.user_id = (select auth.uid()))
);

create policy "Users can update their own cards"
on public.cards for update
to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (select 1 from public.decks where decks.id = deck_id and decks.user_id = (select auth.uid()))
);

create policy "Users can delete their own cards"
on public.cards for delete
to authenticated
using ((select auth.uid()) = user_id);
