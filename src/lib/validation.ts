import { z } from 'zod';
import { getAllowedMediaConfig } from '@/lib/env';

const pinSchema = z
  .string()
  .trim()
  .regex(/^\d{4,6}$/, 'PIN must be 4 to 6 digits');

export function isApprovedMediaImageUrl(rawUrl: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (parsed.username !== '' || parsed.password !== '') return false;
  if (parsed.port !== '') return false;

  const hostname = parsed.hostname.toLowerCase();
  const { cloudinaryCloudName, allowedHosts } = getAllowedMediaConfig();

  if (hostname === 'res.cloudinary.com') {
    if (!cloudinaryCloudName) return false;
    return parsed.pathname.startsWith(`/${cloudinaryCloudName}/`);
  }

  return allowedHosts.includes(hostname);
}

export const roomOptionInputSchema = z.object({
  label: z.string().trim().min(1, 'Option label is required').max(120, 'Option label is too long'),
  description: z.string().trim().max(240, 'Description is too long').optional().default(''),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || isApprovedMediaImageUrl(val),
      'Image URL must be an HTTPS URL on an approved media CDN'
    )
    .optional()
    .or(z.literal('')),
});

export const createRoomSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
    description: z.string().trim().max(500).optional().default(''),
    showCreator: z.boolean().default(true),
    creatorName: z.string().trim().max(80).optional().default(''),
    votingMode: z.enum(['single', 'multiple', 'ranked']),
    maxChoices: z.number().int().min(2).max(10).optional(),
    options: z
      .array(roomOptionInputSchema)
      .min(2, 'At least 2 options are required')
      .max(30, 'Maximum 30 options allowed'),
    allowOther: z.boolean().default(false),
    duplicateMode: z.enum(['strict', 'soft']).default('strict'),
    requireName: z.boolean().default(true),
    voterListVisibility: z.enum(['public', 'voters_only', 'hidden']).default('public'),
    requirePin: z.boolean().default(false),
    pin: pinSchema.optional().or(z.literal('')),
    allowEdit: z.boolean().default(false),
    enableTurnstile: z.boolean().default(true),
    showLiveResults: z.boolean().default(true),
    allowComments: z.boolean().default(true),
    showLiveCount: z.boolean().default(true),
    startsAt: z.string().datetime({ offset: true }).optional().or(z.literal('')),
    endsAt: z.string().datetime({ offset: true }).optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.requirePin && (!data.pin || !/^\d{4,6}$/.test(data.pin))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['pin'],
        message: 'A 4–6 digit PIN is required when PIN protection is enabled.',
      });
    }
    if (data.votingMode === 'multiple' && data.maxChoices && data.maxChoices > data.options.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['maxChoices'],
        message: 'Max choices cannot exceed the number of options.',
      });
    }
    if (data.startsAt && data.endsAt && new Date(data.endsAt) <= new Date(data.startsAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endsAt'],
        message: 'End time must be after start time.',
      });
    }
  });

export const enterGateSchema = z.object({
  slug: z.string().trim().min(2).max(64),
  voterName: z.string().trim().max(80).optional(),
  pin: pinSchema.optional().or(z.literal('')),
  turnstileToken: z.string().trim().min(1, 'Verification token is required'),
});

export const castVoteSchema = z.discriminatedUnion('votingMode', [
  z.object({
    roomSlug: z.string().trim().min(2).max(64),
    votingMode: z.literal('single'),
    choicePayload: z.string().trim().min(1, 'Please select an option').max(120),
    writeIn: z.string().trim().max(120).optional(),
    anonymousComment: z.string().trim().max(300).optional(),
    turnstileToken: z.string().trim().optional(),
  }),
  z.object({
    roomSlug: z.string().trim().min(2).max(64),
    votingMode: z.literal('multiple'),
    choicePayload: z.array(z.string().trim().min(1).max(120)).min(1, 'Select at least one option').max(10),
    writeIn: z.string().trim().max(120).optional(),
    anonymousComment: z.string().trim().max(300).optional(),
    turnstileToken: z.string().trim().optional(),
  }),
  z.object({
    roomSlug: z.string().trim().min(2).max(64),
    votingMode: z.literal('ranked'),
    choicePayload: z.array(z.string().trim().min(1).max(120)).min(1, 'Rank at least one option').max(30),
    writeIn: z.string().trim().max(120).optional(),
    anonymousComment: z.string().trim().max(300).optional(),
    turnstileToken: z.string().trim().optional(),
  }),
]);

export const adminActionSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('pause') }),
  z.object({ action: z.literal('resume') }),
  z.object({ action: z.literal('close') }),
  z.object({
    action: z.literal('remove_voter'),
    voterId: z.string().trim().uuid('Invalid voter ID'),
  }),
  z.object({
    action: z.literal('moderate_comment'),
    commentId: z.string().trim().uuid('Invalid comment ID'),
    approved: z.boolean(),
  }),
  z.object({
    action: z.literal('update_settings'),
    showLiveResults: z.boolean().optional(),
    endsAt: z.string().datetime({ offset: true }).nullable().optional(),
  }),
]);

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type EnterGateInput = z.infer<typeof enterGateSchema>;
export type CastVoteInput = z.infer<typeof castVoteSchema>;
export type AdminActionInput = z.infer<typeof adminActionSchema>;
