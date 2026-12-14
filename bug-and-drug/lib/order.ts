/* "Write the order": the learner builds a prescription field by field, then checks it. Schema only; content is in data/orders/*.json. */
import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9-]+$/);

export const OrderSpecSchema = z.object({
  id,
  scenario: z.string(),
  fields: z.array(z.object({
    key: id,
    label: z.string(),
    options: z.array(z.object({ text: z.string(), ok: z.boolean(), note: z.string() })).min(2),
  })).min(2),
  model_order: z.string(),
  sources: z.array(id).min(1),
  reviewed: z.boolean(),
});
export type OrderSpec = z.infer<typeof OrderSpecSchema>;
