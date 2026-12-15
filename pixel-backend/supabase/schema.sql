-- =====================================================================
-- Pixel AI Assistant - database schema (Part 1)
-- Run this in: Supabase Dashboard -> SQL Editor -> New query -> Run
-- =====================================================================

create extension if not exists vector;
create extension if not exists pgcrypto;

-- ---------- Catalog (structured facts: queried with SQL, never guessed) ----------

create table if not exists phones (
  id           text primary key,              -- e.g. 'pixel-10-pro'
  name         text not null,                 -- 'Pixel 10 Pro'
  slug         text not null unique,
  tagline      text,
  release_date date,
  specs        jsonb not null default '{}'::jsonb,  -- display, battery, camera, etc.
  source_url   text,                          -- where these facts came from
  created_at   timestamptz not null default now()
);

create table if not exists variants (
  id         uuid primary key default gen_random_uuid(),
  phone_id   text not null references phones(id) on delete cascade,
  storage    text not null,                   -- '256GB'
  ram        text,
  color      text not null,
  region     text,
  price_usd  numeric(8,2),
  created_at timestamptz not null default now()
);
create index if not exists variants_phone_idx on variants(phone_id);

create table if not exists components (
  id             text primary key,            -- MUST match mesh name in your Three.js scene, e.g. 'tensor_g5'
  phone_id       text not null references phones(id) on delete cascade,
  name           text not null,               -- 'Tensor G5 chipset'
  category       text not null,               -- 'processor' | 'camera' | 'battery' | 'display' | ...
  summary        text not null,               -- short, human-readable explanation
  specs          jsonb not null default '{}'::jsonb,
  explode_stage  real,                        -- 0..1 scroll progress where the part is revealed
  camera_target  jsonb,                       -- {"position":[x,y,z],"lookAt":[x,y,z]}
  source_url     text,
  created_at     timestamptz not null default now()
);
create index if not exists components_phone_idx on components(phone_id);

create table if not exists accessories (
  id                    text primary key,
  name                  text not null,
  category              text not null,        -- 'case' | 'charger' | 'earbuds' | ...
  description           text,
  compatible_phone_ids  text[] not null default '{}',
  specs                 jsonb not null default '{}'::jsonb,
  price_usd             numeric(8,2),
  created_at            timestamptz not null default now()
);

-- ---------- Knowledge base for RAG (descriptive text + embeddings) ----------

create table if not exists knowledge_chunks (
  id            uuid primary key default gen_random_uuid(),
  phone_id      text references phones(id) on delete cascade,
  component_id  text references components(id) on delete cascade,
  accessory_id  text references accessories(id) on delete cascade,
  content       text not null,
  embedding     vector(1024),                 -- change 1024 if your embedding model differs
  created_at    timestamptz not null default now()
);
create index if not exists knowledge_embedding_idx
  on knowledge_chunks using hnsw (embedding vector_cosine_ops);

create or replace function match_knowledge(
  query_embedding vector(1024),
  match_count     int default 5,
  filter_phone_id text default null
)
returns table (id uuid, phone_id text, component_id text, accessory_id text, content text, similarity float)
language sql stable as $$
  select k.id, k.phone_id, k.component_id, k.accessory_id, k.content,
         1 - (k.embedding <=> query_embedding) as similarity
  from knowledge_chunks k
  where (filter_phone_id is null or k.phone_id = filter_phone_id)
  order by k.embedding <=> query_embedding
  limit match_count;
$$;

-- ---------- Chat history (per user, synced across devices) ----------

create table if not exists conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null default 'New chat',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists conversations_user_idx on conversations(user_id, updated_at desc);

create table if not exists messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references conversations(id) on delete cascade,
  role             text not null check (role in ('user','assistant')),
  content          text not null,
  actions          jsonb,                     -- e.g. [{"type":"focus_component",...}]
  created_at       timestamptz not null default now()
);
create index if not exists messages_convo_idx on messages(conversation_id, created_at);

-- Keep conversations.updated_at fresh when a message is added
create or replace function touch_conversation() returns trigger language plpgsql as $$
begin
  update conversations set updated_at = now() where id = new.conversation_id;
  return new;
end $$;

drop trigger if exists messages_touch_conversation on messages;
create trigger messages_touch_conversation
  after insert on messages
  for each row execute function touch_conversation();

-- ---------- Row Level Security ----------
-- Catalog tables: public read-only. Chat tables: owner only.

alter table phones            enable row level security;
alter table variants          enable row level security;
alter table components        enable row level security;
alter table accessories       enable row level security;
alter table knowledge_chunks  enable row level security;
alter table conversations     enable row level security;
alter table messages          enable row level security;

create policy "catalog read phones"      on phones      for select using (true);
create policy "catalog read variants"    on variants    for select using (true);
create policy "catalog read components"  on components  for select using (true);
create policy "catalog read accessories" on accessories for select using (true);
-- knowledge_chunks: no public policy; only the server (service role) reads it.

create policy "own conversations select" on conversations for select using (auth.uid() = user_id);
create policy "own conversations insert" on conversations for insert with check (auth.uid() = user_id);
create policy "own conversations update" on conversations for update using (auth.uid() = user_id);
create policy "own conversations delete" on conversations for delete using (auth.uid() = user_id);

create policy "own messages select" on messages for select
  using (exists (select 1 from conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy "own messages insert" on messages for insert
  with check (exists (select 1 from conversations c where c.id = conversation_id and c.user_id = auth.uid()));
