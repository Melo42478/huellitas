-- Huellitas Arcoíris — Eventos con álbum de fotos

create table events (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  event_date   date not null default current_date,
  place        text not null default '',
  description  text not null default '',
  photos       text[] not null default '{}',
  cover        text,
  created_at   timestamptz not null default now()
);

create index events_event_date_idx on events (event_date desc);

alter table events enable row level security;

create policy "events are publicly readable" on events
  for select using (true);
create policy "authenticated can insert events" on events
  for insert to authenticated with check (true);
create policy "authenticated can update events" on events
  for update to authenticated using (true) with check (true);
create policy "authenticated can delete events" on events
  for delete to authenticated using (true);

-- Storage bucket for event photos
insert into storage.buckets (id, name, public)
  values ('event-photos', 'event-photos', true)
  on conflict (id) do nothing;

create policy "public can view event photos" on storage.objects
  for select using (bucket_id = 'event-photos');
create policy "authenticated can upload event photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'event-photos');
create policy "authenticated can update event photos" on storage.objects
  for update to authenticated using (bucket_id = 'event-photos');
create policy "authenticated can delete event photos" on storage.objects
  for delete to authenticated using (bucket_id = 'event-photos');
