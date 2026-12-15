import { supabase } from "../lib/supabase.js";

export type Json = Record<string, unknown>;

export interface PhoneRow {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  release_date: string | null;
  specs: Json;
  source_url: string | null;
  route: string | null;
}

export interface ComponentRow {
  id: string;
  phone_id: string;
  name: string;
  category: string;
  summary: string;
  specs: Json;
  explode_stage: number | null;
  camera_target: Json | null;
  mesh_name: string | null;
  source_url: string | null;
}

export interface VariantRow {
  id: string;
  phone_id: string;
  storage: string;
  ram: string | null;
  color: string;
  region: string | null;
  price_usd: number | null;
}

export interface AccessoryRow {
  id: string;
  name: string;
  category: string;
  description: string | null;
  compatible_phone_ids: string[];
  specs: Json;
  price_usd: number | null;
}

// The catalog is small and rarely changes, so phones + components are cached in memory.
const TTL_MS = 5 * 60 * 1000;
let cache: { at: number; phones: PhoneRow[]; components: ComponentRow[] } | null = null;

export function clearCatalogCache() {
  cache = null;
}

export async function getCatalogIndex() {
  if (cache && Date.now() - cache.at < TTL_MS) return cache;

  const [p, c] = await Promise.all([
    supabase.from("phones").select("*").order("name"),
    supabase.from("components").select("*").order("name"),
  ]);
  if (p.error) throw p.error;
  if (c.error) throw c.error;

  cache = {
    at: Date.now(),
    phones: (p.data ?? []) as PhoneRow[],
    components: (c.data ?? []) as ComponentRow[],
  };
  return cache;
}

export async function getPhone(id: string) {
  return (await getCatalogIndex()).phones.find((p) => p.id === id) ?? null;
}

export async function getComponent(id: string) {
  return (await getCatalogIndex()).components.find((c) => c.id === id) ?? null;
}

export async function getComponentsForPhone(phoneId: string) {
  return (await getCatalogIndex()).components.filter((c) => c.phone_id === phoneId);
}

export async function getVariants(phoneId: string) {
  const { data, error } = await supabase
    .from("variants")
    .select("*")
    .eq("phone_id", phoneId)
    .order("storage");
  if (error) throw error;
  return (data ?? []) as VariantRow[];
}

export async function getAccessories(opts: { phoneId?: string; category?: string } = {}) {
  let q = supabase.from("accessories").select("*").order("name");
  if (opts.phoneId) q = q.contains("compatible_phone_ids", [opts.phoneId]);
  if (opts.category) q = q.eq("category", opts.category);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as AccessoryRow[];
}

// Simple keyword scoring over the in-memory components (vector search comes in Part 4)
export async function searchComponents(query: string, phoneId?: string) {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1);
  if (tokens.length === 0) return [];

  const { components } = await getCatalogIndex();
  return components
    .filter((c) => !phoneId || c.phone_id === phoneId)
    .map((c) => {
      const name = c.name.toLowerCase();
      const hay = `${name} ${c.category.toLowerCase()} ${c.summary.toLowerCase()}`;
      let score = 0;
      for (const t of tokens) {
        if (name.includes(t)) score += 3;
        else if (hay.includes(t)) score += 1;
      }
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.c);
}
