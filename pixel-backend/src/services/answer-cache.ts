// Remembers verified answers to single-turn questions, so a repeated question (for example the
// demo questions on presentation day) is answered instantly, without calling any AI provider.
// Stored in pixel-backend/.cache/answers.json so it survives restarts.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { env } from "../config/env.js";
import type { FocusAction } from "./tools.js";

interface Entry {
  text: string;
  actions: FocusAction[];
  provider?: string;
  at: number;
}

const FILE = fileURLToPath(new URL("../../.cache/answers.json", import.meta.url));
const TTL_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 300;

let store: Record<string, Entry> | null = null;

export const cacheEnabled = () => env.ANSWER_CACHE === "on";

export function normalizeQuestion(q: string) {
  return q.toLowerCase().replace(/\s+/g, " ").replace(/[?!.\s]+$/g, "").trim();
}

function load() {
  if (store) return store;
  try {
    store = JSON.parse(fs.readFileSync(FILE, "utf8")) as Record<string, Entry>;
  } catch {
    store = {};
  }
  return store;
}

function save() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(store ?? {}, null, 1));
  } catch (err) {
    console.warn("[cache] could not write cache file:", (err as Error).message);
  }
}

export function getCached(question: string): Entry | null {
  const e = load()[normalizeQuestion(question)];
  if (!e) return null;
  if (Date.now() - e.at > TTL_MS) return null;
  return e;
}

export function setCached(question: string, entry: Omit<Entry, "at">) {
  const s = load();
  s[normalizeQuestion(question)] = { ...entry, at: Date.now() };
  const keys = Object.keys(s);
  if (keys.length > MAX_ENTRIES) {
    keys.sort((a, b) => s[a].at - s[b].at).slice(0, keys.length - MAX_ENTRIES).forEach((k) => delete s[k]);
  }
  save();
}

export function clearCache() {
  store = {};
  save();
}

export function cacheSize() {
  return Object.keys(load()).length;
}
