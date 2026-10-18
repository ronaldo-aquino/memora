alter table public.decks add column last_studied_at timestamptz;

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  card_id uuid not null references public.cards (id) on delete cascade,
  deck_id uuid not null references public.decks (id) on delete cascade,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  kind text not null check (kind in ('review', 'learning', 'practice')),
  reviewed_at timestamptz not null,
  duration_ms integer not null check (duration_ms >= 0),
  scheduled_days integer not null check (scheduled_days >= 0),
  created_at timestamptz not null default now()
);

create index reviews_user_id_reviewed_at_idx on public.reviews (user_id, reviewed_at desc);
create index reviews_deck_id_reviewed_at_idx on public.reviews (deck_id, reviewed_at);
create index reviews_card_id_idx on public.reviews (card_id);

alter table public.reviews enable row level security;

create policy "Users can view their own reviews"
on public.reviews for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can record reviews of their own cards"
on public.reviews for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.cards
    where cards.id = card_id and cards.deck_id = reviews.deck_id and cards.user_id = (select auth.uid())
  )
);

create function public.save_review(
  p_card_id uuid,
  p_rating text,
  p_kind text,
  p_reviewed_at timestamptz,
  p_duration_ms integer,
  p_state text,
  p_due timestamptz,
  p_stability double precision,
  p_difficulty double precision,
  p_scheduled_days integer,
  p_learning_steps integer,
  p_reps integer,
  p_lapses integer,
  p_last_review timestamptz
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_card public.cards;
begin
  select * into v_card from public.cards where id = p_card_id;
  if not found then
    raise exception 'card not found' using errcode = 'P0002';
  end if;

  insert into public.reviews (card_id, deck_id, rating, kind, reviewed_at, duration_ms, scheduled_days)
  values (
    p_card_id,
    v_card.deck_id,
    p_rating,
    p_kind,
    p_reviewed_at,
    p_duration_ms,
    case when p_kind = 'practice' then v_card.scheduled_days else p_scheduled_days end
  );

  if p_kind <> 'practice' then
    update public.cards
    set
      state = p_state,
      due = p_due,
      stability = p_stability,
      difficulty = p_difficulty,
      scheduled_days = p_scheduled_days,
      learning_steps = p_learning_steps,
      reps = p_reps,
      lapses = p_lapses,
      last_review = p_last_review
    where id = p_card_id;
  end if;

  update public.decks
  set last_studied_at = greatest(coalesce(last_studied_at, p_reviewed_at), p_reviewed_at)
  where id = v_card.deck_id;
end;
$$;

revoke execute on function public.save_review(
  uuid, text, text, timestamptz, integer, text, timestamptz, double precision, double precision,
  integer, integer, integer, integer, timestamptz
) from public, anon;

grant execute on function public.save_review(
  uuid, text, text, timestamptz, integer, text, timestamptz, double precision, double precision,
  integer, integer, integer, integer, timestamptz
) to authenticated;
