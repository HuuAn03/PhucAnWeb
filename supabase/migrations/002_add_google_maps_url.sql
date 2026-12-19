-- Add optional google_maps_url column to site_settings
alter table public.site_settings
  add column if not exists google_maps_url text not null default '';
