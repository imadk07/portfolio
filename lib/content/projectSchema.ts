// The shape every project file's front matter must have, and the check that enforces it.
import { z } from 'zod';
import { stack } from '@/content/stack';

export const projectSchema = z
  .object({
    title: z.string().min(1),
    summary: z.string().min(1),
    order: z.number().int().positive(),
    tags: z.array(z.string().min(1)),
    problem: z.string().min(1),
    approach: z.string().min(1),
    decision: z.string().min(1),
    decisionWhy: z.string().min(1),
    result: z.string().min(1).optional(),
    github: z
      .string()
      .url()
      .refine((v) => v.startsWith('https://'), 'must start with https://')
      .optional(),
    scene: z.string().min(1).optional(),
    featured: z.boolean().optional(),
  })
  .strict();

export type ProjectMeta = z.infer<typeof projectSchema>;

/** Checks one file's front matter. On failure the error names the file and the field. */
export function parseProjectMeta(file: string, data: unknown): ProjectMeta {
  const result = projectSchema.safeParse(data);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  if (!issue) throw new Error(`${file}: invalid front matter`);
  const keys = issue.code === 'unrecognized_keys' ? issue.keys.join(', ') : issue.path.join('.');
  throw new Error(`${file}: ${keys}: ${issue.message}`);
}

const knownTags: ReadonlySet<string> = new Set(stack.flatMap((group) => group.items));

/** Fails when a tag is not an item in content/stack.ts, naming the file and the tag. */
export function checkTags(file: string, tags: readonly string[]): void {
  for (const tag of tags) {
    if (!knownTags.has(tag)) throw new Error(`${file}: tags: "${tag}" is not an item in content/stack.ts`);
  }
}
