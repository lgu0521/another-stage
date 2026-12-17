import { z } from 'zod';

export const InitialPersonaSchema = z
  .object({
    values: z
      .array(z.string().min(2).max(100))
      .min(1)
      .max(3),

    beliefs: z
      .array(z.string().min(2).max(150))
      .min(1)
      .max(3),

    initialGoal: z
      .object({
        title: z.string().min(2).max(100),
        reason: z.string().min(2).max(200),
      })
      .strict(),
  })
  .strict();

export type InitialPersona = z.infer<
  typeof InitialPersonaSchema
>;

export const InitialPersonaJsonSchema =
  z.toJSONSchema(InitialPersonaSchema);