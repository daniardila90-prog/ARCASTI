-- Concurso Arcasti: esquema inicial
-- Firmas participantes nunca acceden directamente a estas tablas (RLS solo permite
-- lectura a admins). Todas las escrituras públicas del wizard pasan por Route Handlers
-- de Next.js usando la service-role key, que ignora RLS por diseño.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- proposals
-- ---------------------------------------------------------------------------
create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  proposal_code text not null unique,
  status text not null default 'draft' check (status in ('draft', 'submitted')),

  -- concepto
  concept_idea text,
  concept_development text,

  -- sitio
  site_opportunities text,
  site_constraints text,

  -- programa hotelero
  category_positioning text,
  proposed_keys integer,
  program_narrative text,

  -- experiencia del huésped
  guest_experience_narrative text,
  foh_circulation text,
  boh_circulation text,

  -- materialidad
  structural_system text,
  materials_strategy text,

  -- sostenibilidad
  sustainability_energy text,
  sustainability_water text,
  sustainability_materials text,
  sustainability_certification text,

  -- cronograma y presupuesto
  schedule_json jsonb not null default '{}'::jsonb,
  budget_json jsonb not null default '[]'::jsonb,

  -- cuadro de áreas (totales)
  total_built_area numeric,
  keys_count integer,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz
);

create index proposals_status_idx on public.proposals (status);

-- ---------------------------------------------------------------------------
-- proposal_areas — filas normalizadas del cuadro de áreas estandarizado
-- ---------------------------------------------------------------------------
create table public.proposal_areas (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  component text not null check (
    component in (
      'habitaciones',
      'areas_publicas',
      'alimentos_bebidas',
      'amenidades',
      'salones_eventos',
      'boh',
      'circulaciones',
      'estacionamientos'
    )
  ),
  num_espacios integer,
  area_m2 numeric,
  pct_total numeric,
  observaciones text,
  unique (proposal_id, component)
);

-- ---------------------------------------------------------------------------
-- proposal_room_types — tipologías de habitación
-- ---------------------------------------------------------------------------
create table public.proposal_room_types (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  name text not null,
  area_m2 numeric
);

-- ---------------------------------------------------------------------------
-- proposal_files — archivos subidos (Storage bucket "proposal-files")
-- ---------------------------------------------------------------------------
create table public.proposal_files (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  kind text not null check (
    kind in ('pptx', 'pdf', 'render', 'planta', 'corte', 'fachada', 'otro')
  ),
  storage_path text not null,
  file_name text not null,
  uploaded_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- identification_forms — identidad real de la firma, sellada aparte
-- ---------------------------------------------------------------------------
create table public.identification_forms (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null unique references public.proposals (id) on delete cascade,
  firm_name text not null,
  contact_name text,
  email text,
  phone text,
  nit text,
  submitted_at timestamptz not null default now(),
  revealed_at timestamptz,
  revealed_by uuid references auth.users (id)
);

-- ---------------------------------------------------------------------------
-- admins — usuarios de Supabase Auth con acceso al panel admin
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- evaluations — rúbrica de evaluación por admin/jurado
-- ---------------------------------------------------------------------------
create table public.evaluations (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  evaluator_id uuid not null references auth.users (id) on delete cascade,
  score_concepto smallint not null check (score_concepto between 0 and 10),
  score_sitio smallint not null check (score_sitio between 0 and 10),
  score_programa smallint not null check (score_programa between 0 and 10),
  score_experiencia smallint not null check (score_experiencia between 0 and 10),
  score_sostenibilidad smallint not null check (score_sostenibilidad between 0 and 10),
  score_viabilidad smallint not null check (score_viabilidad between 0 and 10),
  total_score numeric generated always as (
    (
      score_concepto + score_sitio + score_programa + score_experiencia +
      score_sostenibilidad + score_viabilidad
    )::numeric / 6
  ) stored,
  comments text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (proposal_id, evaluator_id)
);

-- ---------------------------------------------------------------------------
-- helper: is_admin()
-- ---------------------------------------------------------------------------
create function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS — solo admins autenticados pueden leer/escribir vía sesión.
-- Las escrituras públicas del wizard usan la service-role key y no pasan por RLS.
-- ---------------------------------------------------------------------------
alter table public.proposals enable row level security;
alter table public.proposal_areas enable row level security;
alter table public.proposal_room_types enable row level security;
alter table public.proposal_files enable row level security;
alter table public.identification_forms enable row level security;
alter table public.admins enable row level security;
alter table public.evaluations enable row level security;

create policy "admins_select_proposals" on public.proposals
  for select using (public.is_admin());

create policy "admins_select_proposal_areas" on public.proposal_areas
  for select using (public.is_admin());

create policy "admins_select_proposal_room_types" on public.proposal_room_types
  for select using (public.is_admin());

create policy "admins_select_proposal_files" on public.proposal_files
  for select using (public.is_admin());

create policy "admins_select_identification_forms" on public.identification_forms
  for select using (public.is_admin());

create policy "admins_update_identification_forms" on public.identification_forms
  for update using (public.is_admin()) with check (public.is_admin());

create policy "admins_select_admins" on public.admins
  for select using (public.is_admin());

create policy "admins_select_evaluations" on public.evaluations
  for select using (public.is_admin());

create policy "admins_insert_own_evaluations" on public.evaluations
  for insert with check (public.is_admin() and evaluator_id = auth.uid());

create policy "admins_update_own_evaluations" on public.evaluations
  for update using (public.is_admin() and evaluator_id = auth.uid())
  with check (public.is_admin() and evaluator_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage buckets
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('proposal-files', 'proposal-files', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('template', 'template', true)
on conflict (id) do nothing;

create policy "public_read_template" on storage.objects
  for select using (bucket_id = 'template');

create policy "admins_read_proposal_files" on storage.objects
  for select using (bucket_id = 'proposal-files' and public.is_admin());

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger proposals_set_updated_at
  before update on public.proposals
  for each row execute function public.set_updated_at();

create trigger evaluations_set_updated_at
  before update on public.evaluations
  for each row execute function public.set_updated_at();
