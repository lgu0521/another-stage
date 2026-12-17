import { z } from 'zod';

export const PersonalityProfileSchema = z
  .object({
    introversion: z.number().int().min(0).max(100),
    intuition: z.number().int().min(0).max(100),
    feeling: z.number().int().min(0).max(100),
    perceiving: z.number().int().min(0).max(100),
  })
  .strict();

export const CreateArtistSchema = z
  .object({
    creatorId: z.string().uuid(),

    nickname: z.string().trim().min(1).max(50),

    gender: z.enum([
      'MALE',
      'FEMALE',
      'OTHER',
      'UNSPECIFIED',
    ]),

    age: z.number().int().min(18).max(100),

    background: z.string().trim().min(1).max(3000),

    personality: PersonalityProfileSchema,
  })
  .strict();

export type PersonalityProfile = z.infer<
  typeof PersonalityProfileSchema
>;

export type CreateArtistInput = z.infer<
  typeof CreateArtistSchema
>;