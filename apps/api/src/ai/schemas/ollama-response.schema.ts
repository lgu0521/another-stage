import { z } from 'zod';

export const OllamaResponseSchema = z.object({
  model: z.string(),

  message: z.object({
    role: z.literal('assistant'),
    content: z.string(),
  }),

  done: z.literal(true),
  done_reason: z.string(),

  total_duration: z.number().nonnegative(),
  load_duration: z.number().nonnegative(),

  prompt_eval_count: z.number().int().nonnegative(),
  prompt_eval_cached_count: z
    .number()
    .int()
    .nonnegative()
    .optional(),

  prompt_eval_duration: z.number().nonnegative(),

  eval_count: z.number().int().nonnegative(),
  eval_duration: z.number().nonnegative(),
});

export type OllamaResponse = z.infer<
  typeof OllamaResponseSchema
>;