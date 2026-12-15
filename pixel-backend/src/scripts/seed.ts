// Usage: npx tsx src/scripts/seed.ts
import { supabase } from "../lib/supabase.js";
import { accessories, phones } from "../data/seed-data.js";
import { buildComponents, loadPartConfig } from "../data/from-frontend.js";

// phone id in the database -> folder of that phone's 3D config in the frontend src/
const PHONE_CONFIG_FOLDERS: Record<string, string> = {
  "pixel-10-pro": "pixel3d",
  "pixel-10-pro-fold": "pixel3d-fold",
};

async function check(label: string, p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p;
  if (error) {
    console.error(`FAILED: ${label} -> ${error.message}`);
    process.exit(1);
  }
  console.log(`ok: ${label}`);
}

async function main() {
  await check(
    "phones",
    supabase.from("phones").upsert(
      phones.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        tagline: p.tagline,
        release_date: p.release_date,
        specs: p.specs,
        source_url: p.source_url,
        route: p.route,
      }))
    )
  );

  // Variants and components are rebuilt from scratch so re-running never creates duplicates
  for (const p of phones) {
    await check(`clear variants ${p.id}`, supabase.from("variants").delete().eq("phone_id", p.id));
    const rows = p.storages.flatMap((storage) =>
      p.colors.map((color) => ({ phone_id: p.id, storage, color, ram: p.ram }))
    );
    await check(`variants ${p.id} (${rows.length})`, supabase.from("variants").insert(rows));

    const folder = PHONE_CONFIG_FOLDERS[p.id];
    if (!folder) {
      console.log(`skipped: components for ${p.id} (no 3D config folder mapped)`);
      continue;
    }
    const { details, labels } = await loadPartConfig(folder);
    const components = buildComponents(p.id, details, labels, null);
    await check(`clear components ${p.id}`, supabase.from("components").delete().eq("phone_id", p.id));
    await check(`components ${p.id} (${components.length})`, supabase.from("components").insert(components));
  }

  if (accessories.length) {
    await check("accessories", supabase.from("accessories").upsert(accessories));
  } else {
    console.log("skipped: accessories (none defined yet)");
  }

  console.log("Seed complete.");
}

main();
