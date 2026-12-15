-- Run in Supabase SQL Editor AFTER schema.sql
-- phones.route      : the frontend route of that phone's 3D page (e.g. /pixel-10-pro)
-- components.mesh_name : the exact mesh/object name in the Three.js scene
alter table phones     add column if not exists route text;
alter table components add column if not exists mesh_name text;
