import type { Tool } from "@anthropic-ai/sdk/resources/messages.js";
import { z } from "zod";
import { env } from "../config/env.js";
import {
  getAccessories,
  getCatalogIndex,
  getComponentsForPhone,
  getPhone,
  getVariants,
  searchComponents,
  type ComponentRow,
  type VariantRow,
} from "./catalog.js";

export interface FocusAction {
  type: "focus_component";
  phone_id: string;
  phone_name: string;
  component_id: string;
  component_name: string;
  mesh_name: string | null;
  route: string | null;
  explode_stage: number | null;
  camera_target: unknown;
}

export interface ToolContext {
  emitAction: (action: FocusAction) => void;
}

// "Compact" mode keeps prompts small so providers with a small context window (e.g. 8K) work.
const compact = () => env.LLM_COMPACT === "on";

// Tool definitions are built per request so the phone ids always reflect the real DB contents.
export async function buildTools(): Promise<Tool[]> {
  const { phones, components } = await getCatalogIndex();
  const phoneIds = phones.map((p) => p.id);
  const componentIds = components.map((c) => c.id);
  const exampleId = components[0]?.id ?? "pixel-10-pro:camTele";

  const phoneProp = (description: string) => ({
    type: "string",
    description,
    ...(phoneIds.length ? { enum: phoneIds } : {}),
  });
  // Full mode: an enum of every component id (the model cannot invent one).
  // Compact mode: a plain string; the server resolves it and rejects unknown parts.
  const componentProp = (description: string) =>
    compact() || componentIds.length === 0
      ? { type: "string", description: `${description}. Use an id from get_phone_specs or search_components, e.g. ${exampleId}` }
      : { type: "string", description, enum: componentIds };

  return [
    {
      name: "list_phones",
      description: "List every phone available on this site with its id, name and tagline.",
      input_schema: { type: "object", properties: {} },
    },
    {
      name: "get_phone_specs",
      description:
        "Get the official specs, the official variants (storage options and colors) and the list of internal components for one phone.",
      input_schema: {
        type: "object",
        properties: { phone_id: phoneProp("The phone id") },
        required: ["phone_id"],
      },
    },
    {
      name: "compare_phones",
      description: "Fetch the specs, variants and components of two different phones so they can be compared.",
      input_schema: {
        type: "object",
        properties: {
          phone_a: phoneProp("First phone id"),
          phone_b: phoneProp("Second phone id"),
        },
        required: ["phone_a", "phone_b"],
      },
    },
    {
      name: "get_component",
      description: "Get the details of one specific hardware component.",
      input_schema: {
        type: "object",
        properties: {
          component_id: componentProp("The component id"),
          phone_id: phoneProp("Optional: the phone the component belongs to"),
        },
        required: ["component_id"],
      },
    },
    {
      name: "search_components",
      description:
        "Search components by keyword (e.g. 'camera', 'battery', 'chip', 'hinge'). Use this when the user asks about a part and you do not know its id.",
      input_schema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Keywords to search for" },
          phone_id: phoneProp("Optional: restrict the search to one phone"),
        },
        required: ["query"],
      },
    },
    {
      name: "list_accessories",
      description: "List accessories, optionally filtered by compatible phone and/or category.",
      input_schema: {
        type: "object",
        properties: {
          phone_id: phoneProp("Optional: only accessories compatible with this phone"),
          category: { type: "string", description: "Optional category, e.g. case, charger" },
        },
      },
    },
    {
      name: "show_component",
      description:
        "Take the user to the 3D page of a phone and show them exactly where a component is. Call this whenever the user asks to see, show, locate or view a part.",
      input_schema: {
        type: "object",
        properties: {
          phone_id: phoneProp("The phone the component belongs to"),
          component_id: componentProp("The component to show"),
        },
        required: ["phone_id", "component_id"],
      },
    },
  ] as Tool[];
}

const schemas = {
  get_phone_specs: z.object({ phone_id: z.string() }),
  compare_phones: z.object({ phone_a: z.string(), phone_b: z.string() }),
  get_component: z.object({ component_id: z.string(), phone_id: z.string().optional() }),
  search_components: z.object({ query: z.string().max(200), phone_id: z.string().optional() }),
  list_accessories: z.object({ phone_id: z.string().optional(), category: z.string().optional() }),
  show_component: z.object({ phone_id: z.string(), component_id: z.string() }),
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// Finds a component from whatever the model sends: full id, part id (mesh name) or its name.
export async function resolveComponent(
  raw: string,
  phoneId?: string
): Promise<{ match?: ComponentRow; ambiguous?: ComponentRow[]; pool: ComponentRow[] }> {
  const { components } = await getCatalogIndex();
  const pool = phoneId ? components.filter((c) => c.phone_id === phoneId) : components;
  const exact = pool.find((c) => c.id === raw);
  if (exact) return { match: exact, pool };

  const tail = norm(raw.includes(":") ? raw.split(":").pop()! : raw);
  const tiers = [
    pool.filter((c) => norm(c.mesh_name ?? "") === tail),
    pool.filter((c) => norm(c.name) === tail),
    pool.filter((c) => tail.length >= 4 && (norm(c.name).includes(tail) || norm(c.mesh_name ?? "") === tail)),
  ];
  for (const hits of tiers) {
    if (hits.length === 1) return { match: hits[0], pool };
    if (hits.length > 1) return { ambiguous: hits, pool };
  }
  return { pool };
}

function summarizeVariants(rows: VariantRow[]) {
  const uniq = <T,>(a: T[]) => [...new Set(a)];
  const size = (s: string) => (/TB/i.test(s) ? parseFloat(s) * 1024 : parseFloat(s));
  const storage = uniq(rows.map((r) => r.storage)).sort((a, b) => size(a) - size(b));
  const colors = uniq(rows.map((r) => r.color));
  const ram = uniq(rows.map((r) => r.ram).filter((x): x is string => !!x));
  const priced = rows
    .filter((r) => r.price_usd != null)
    .map((r) => ({ storage: r.storage, color: r.color, price_usd: r.price_usd }));
  return {
    storage_options: storage,
    color_options: colors,
    ram,
    ...(rows.length === storage.length * colors.length && rows.length > 0
      ? { every_storage_available_in_every_color: true }
      : {}),
    ...(priced.length ? { prices: priced } : {}),
  };
}

async function phoneBundle(phoneId: string) {
  const phone = await getPhone(phoneId);
  if (!phone) return null;
  const [variants, components] = await Promise.all([getVariants(phoneId), getComponentsForPhone(phoneId)]);
  return {
    phone: {
      id: phone.id,
      name: phone.name,
      tagline: phone.tagline,
      release_date: phone.release_date,
      specs: phone.specs,
    },
    variants: summarizeVariants(variants),
    components: components.map((c) => ({ id: c.id, name: c.name })),
  };
}

export async function runTool(
  name: string,
  input: unknown,
  ctx: ToolContext
): Promise<{ content: string; isError?: boolean }> {
  const maxChars = compact() ? 3500 : 8000;
  const ok = (data: unknown) => ({ content: JSON.stringify(data).slice(0, maxChars) });
  const fail = (message: string) => ({ content: message, isError: true });

  try {
    switch (name) {
      case "list_phones": {
        const { phones } = await getCatalogIndex();
        return ok(phones.map((p) => ({ id: p.id, name: p.name, tagline: p.tagline })));
      }

      case "get_phone_specs": {
        const args = schemas.get_phone_specs.parse(input);
        const bundle = await phoneBundle(args.phone_id);
        return bundle ? ok(bundle) : fail("Phone not found");
      }

      case "compare_phones": {
        const args = schemas.compare_phones.parse(input);
        if (args.phone_a === args.phone_b) return fail("Choose two different phones to compare");
        const [a, b] = await Promise.all([phoneBundle(args.phone_a), phoneBundle(args.phone_b)]);
        if (!a || !b) return fail("One of the phones was not found");
        return ok({ phone_a: a, phone_b: b });
      }

      case "get_component": {
        const args = schemas.get_component.parse(input);
        const r = await resolveComponent(args.component_id, args.phone_id);
        if (r.ambiguous)
          return fail(
            `Several parts match. Say which phone, or use one of: ${r.ambiguous.map((c) => c.id).join(", ")}`
          );
        if (!r.match) return fail("Component not found. Try search_components with a keyword.");
        const c = r.match;
        const phone = await getPhone(c.phone_id);
        return ok({
          id: c.id,
          phone: phone?.name,
          name: c.name,
          category: c.category,
          summary: c.summary,
          specs: c.specs,
        });
      }

      case "search_components": {
        const args = schemas.search_components.parse(input);
        const results = await searchComponents(args.query, args.phone_id);
        const { phones } = await getCatalogIndex();
        return ok(
          results.slice(0, compact() ? 4 : 6).map((c) => ({
            id: c.id,
            phone: phones.find((p) => p.id === c.phone_id)?.name,
            name: c.name,
            category: c.category,
            summary: c.summary,
            specs: c.specs,
          }))
        );
      }

      case "list_accessories": {
        const args = schemas.list_accessories.parse(input);
        const items = await getAccessories({ phoneId: args.phone_id, category: args.category });
        return ok(
          items.map((a) => ({
            id: a.id,
            name: a.name,
            category: a.category,
            description: a.description,
            compatible_phone_ids: a.compatible_phone_ids,
            specs: a.specs,
            price_usd: a.price_usd,
          }))
        );
      }

      case "show_component": {
        const args = schemas.show_component.parse(input);
        const phone = await getPhone(args.phone_id);
        if (!phone) return fail("Phone not found");
        const r = await resolveComponent(args.component_id, phone.id);
        if (!r.match) {
          const names = r.pool.slice(0, 10).map((c) => `${c.id} (${c.name})`).join("; ");
          return fail(`That part was not found on ${phone.name}. Parts include: ${names}`);
        }
        const c = r.match;

        ctx.emitAction({
          type: "focus_component",
          phone_id: phone.id,
          phone_name: phone.name,
          component_id: c.id,
          component_name: c.name,
          mesh_name: c.mesh_name,
          route: phone.route,
          explode_stage: c.explode_stage,
          camera_target: c.camera_target,
        });
        return ok({
          status: "The user's screen is now opening the 3D view of this component.",
          component: c.name,
          phone: phone.name,
        });
      }

      default:
        return fail(`Unknown tool: ${name}`);
    }
  } catch (err) {
    console.error(`Tool ${name} failed:`, err);
    return fail("The tool failed. Tell the user you could not fetch that information.");
  }
}
