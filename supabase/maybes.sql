-- "Your maybes" guestbook
-- Run in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to run again; it updates the defaults, policies and trigger without touching existing notes.
--
-- How it works:
--   • Visitors (the public key used by the website) can INSERT a message + name, and SELECT rows
--     where approved = true. They cannot edit, hide or delete anything.
--   • New notes go live instantly (approved defaults to true).
--   • To hide a note: Table Editor → maybes → set "approved" to false. To remove it: delete the row.
--   • The database refuses links, a list of rude words, and more than 60 notes in 10 minutes across the whole site.

create table if not exists public.maybes (
    id          uuid primary key default gen_random_uuid(),
    message     text not null check (char_length(message) between 3 and 200),
    name        text check (name is null or char_length(name) <= 40),
    approved    boolean not null default true,
    created_at  timestamptz not null default now()
);

-- Projects created with the earlier version of this script defaulted to "needs approval".
alter table public.maybes alter column approved set default true;

create index if not exists maybes_approved_created_idx on public.maybes (approved, created_at desc);

alter table public.maybes enable row level security;

-- Needed when the project was created with "Grant API access to new tables automatically" turned off.
grant usage on schema public to anon, authenticated;

-- Column-level grants: visitors can only ever write `message` and `name`.
revoke all on public.maybes from anon, authenticated;
grant select (id, message, name, approved, created_at) on public.maybes to anon, authenticated;
grant insert (message, name) on public.maybes to anon, authenticated;

drop policy if exists "Anyone can read approved maybes" on public.maybes;
create policy "Anyone can read approved maybes"
    on public.maybes for select
    to anon, authenticated
    using (approved);

drop policy if exists "Anyone can submit a maybe" on public.maybes;
create policy "Anyone can submit a maybe"
    on public.maybes for insert
    to anon, authenticated
    with check (true);

-- Tidy input and keep the sky friendly. The error messages are shown to the visitor.
create or replace function public.maybes_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    -- Whole words only (\m … \M), case-insensitive. Edit this list freely.
    blocked constant text :=
        '\m(fuck\w*|shit\w*|bitch\w*|cunt\w*|dick|dicks|pussy|slut\w*|whore\w*|asshole\w*|nigg\w*|faggot\w*|retard\w*'
        || '|pukimak|puki|kimak|lancau|pantat|sundal|keparat|bangsat|jubur|butoh|pepek|haram\s*jadah)\M';
begin
    new.message := btrim(new.message);
    new.name := nullif(btrim(new.name), '');

    if (select count(*) from public.maybes where created_at > now() - interval '10 minutes') >= 60 then
        raise exception 'MAYBES_BUSY: The sky is busy right now. Please try again in a few minutes.';
    end if;

    if concat_ws(' ', new.message, new.name) ~* '(https?://|www\.|\.(com|net|org|io|my|xyz|ru)\M)' then
        raise exception 'MAYBES_LINK: Links can''t go in the sky.';
    end if;

    if concat_ws(' ', new.message, new.name) ~* blocked then
        raise exception 'MAYBES_RUDE: Let''s keep the sky kind.';
    end if;

    return new;
end;
$$;

drop trigger if exists maybes_guard on public.maybes;
create trigger maybes_guard
    before insert on public.maybes
    for each row execute function public.maybes_guard();
