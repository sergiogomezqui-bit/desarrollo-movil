-- Parcial 3: reportes del campus con RLS.
-- Ejecutar completo en Supabase > SQL Editor.

create table if not exists public.reportes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  categoria text not null check (categoria in ('Obstáculo', 'Infraestructura', 'Otro')),
  descripcion text not null check (char_length(btrim(descripcion)) between 3 and 300),
  latitud double precision not null check (latitud between -90 and 90),
  longitud double precision not null check (longitud between -180 and 180),
  accel_x double precision not null,
  accel_y double precision not null,
  accel_z double precision not null,
  elevation double precision not null,
  temperatura_c double precision not null,
  humedad_pct double precision not null check (humedad_pct between 0 and 100)
);

alter table public.reportes enable row level security;

-- Todos los usuarios con sesion ven los reportes del campus en el mapa
create policy "ver reportes" on public.reportes
  for select to authenticated using (true);

-- Cada usuario solo crea reportes a su nombre
create policy "crear mis reportes" on public.reportes
  for insert to authenticated with check ((select auth.uid()) = user_id);
