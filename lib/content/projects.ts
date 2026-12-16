// Reads content/projects/*.mdx at build time, checks the front matter and returns the projects in order.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactElement } from 'react';
import { compileMDX } from 'next-mdx-remote/rsc';
import { checkTags, parseProjectMeta, type ProjectMeta } from './projectSchema';

export interface Project extends ProjectMeta {
  slug: string;
  body: string;
}

type Loaded = { project: Project; content: ReactElement };

const dir = path.join(process.cwd(), 'content', 'projects');
let cache: Promise<Loaded[]> | undefined;

async function load(): Promise<Loaded[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.mdx'));
  const loaded = await Promise.all(
    files.map(async (file) => {
      const source = await readFile(path.join(dir, file), 'utf8');
      let compiled;
      try {
        compiled = await compileMDX<Record<string, unknown>>({ source, options: { parseFrontmatter: true } });
      } catch (err) {
        // A YAML or MDX syntax error would not otherwise say which file it came from.
        throw new Error(`${file}: ${err instanceof Error ? err.message : String(err)}`, { cause: err });
      }
      const { frontmatter, content } = compiled;
      const meta = parseProjectMeta(file, frontmatter);
      checkTags(file, meta.tags);
      // \r?\n so a file saved with Windows line endings still has its front matter stripped.
      const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
      return { project: { ...meta, slug: file.replace(/\.mdx$/, ''), body }, content };
    }),
  );
  const seen = new Map<number, string>();
  for (const { project } of loaded.sort((a, b) => a.project.slug.localeCompare(b.project.slug))) {
    const other = seen.get(project.order);
    if (other) throw new Error(`${project.slug}.mdx: order: ${project.order} is already used by ${other}.mdx`);
    seen.set(project.order, project.slug);
  }
  return loaded.sort((a, b) => a.project.order - b.project.order);
}

function loadAll(): Promise<Loaded[]> {
  cache ??= load();
  return cache;
}

export async function getProjects(): Promise<Project[]> {
  return (await loadAll()).map((l) => l.project);
}

export async function getProject(slug: string): Promise<Loaded> {
  const found = (await loadAll()).find((l) => l.project.slug === slug);
  if (!found) throw new Error(`No project file for slug "${slug}"`);
  return found;
}
