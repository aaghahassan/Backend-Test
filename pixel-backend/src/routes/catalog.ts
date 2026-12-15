import type { FastifyInstance } from "fastify";
import {
  getAccessories,
  getCatalogIndex,
  getComponent,
  getComponentsForPhone,
  getPhone,
  getVariants,
} from "../services/catalog.js";

// Public, read-only catalog endpoints (also handy for the 3D pages)
export async function catalogRoutes(app: FastifyInstance) {
  app.get("/phones", async () => {
    const { phones } = await getCatalogIndex();
    return { phones };
  });

  app.get<{ Params: { id: string } }>("/phones/:id", async (req, reply) => {
    const phone = await getPhone(req.params.id);
    if (!phone) return reply.code(404).send({ error: "Phone not found" });
    const [variants, components] = await Promise.all([
      getVariants(phone.id),
      getComponentsForPhone(phone.id),
    ]);
    return { phone, variants, components };
  });

  // Used by the 3D pages to resolve ?focus=<component id> into mesh name, explode stage and camera target
  app.get<{ Params: { id: string } }>("/components/:id", async (req, reply) => {
    const component = await getComponent(req.params.id);
    if (!component) return reply.code(404).send({ error: "Component not found" });
    return { component };
  });

  app.get<{ Querystring: { phone_id?: string; category?: string } }>("/accessories", async (req) => {
    const accessories = await getAccessories({
      phoneId: req.query.phone_id,
      category: req.query.category,
    });
    return { accessories };
  });
}
