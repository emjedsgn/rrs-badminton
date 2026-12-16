create table if not exists public.cup_live_revision (
  id text primary key,
  revision bigint not null default 0
);

insert into public.cup_live_revision (id) values ('default')
on conflict (id) do nothing;

alter table public.cup_live_revision enable row level security;
revoke all on public.cup_live_revision from anon, authenticated;
grant select on public.cup_live_revision to anon, authenticated;
create policy cup_live_revision_read on public.cup_live_revision
  for select to anon, authenticated using (id = 'default');

create function public.notify_cup_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.cup_live_revision set revision = revision + 1 where id = 'default';
  return new;
end;
$$;

revoke all on function public.notify_cup_update() from public, anon, authenticated;

create trigger club_state_notify_cup_update
after update of data on public.club_state
for each row
when (new.id = 'default' and (old.data -> 'cup') is distinct from (new.data -> 'cup'))
execute function public.notify_cup_update();

do $$
begin
  if not exists (
    select from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'cup_live_revision'
  ) then
    alter publication supabase_realtime add table public.cup_live_revision;
  end if;
end;
$$;
