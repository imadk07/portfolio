// Reads content/projects/*.mdx at build time, checks the front matter and returns the projects in order.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ReactElement } from 'react';
import { compileMDX } from 'next-mdx-remote/rsc';
import { parseProjectMeta, type ProjectMeta } from './projectSchema';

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
      const { frontmatter, content } = await compileMDX<Record<string, unknown>>({
        source,
        options: { parseFrontmatter: true },
      });
      const meta = parseProjectMeta(file, frontmatter);
      const body = source.replace(/^---\n[\s\S]*?\n---\n?/, '').trim();
      return { project: { ...meta, slug: file.replace(/\.mdx$/, ''), body }, content };
    }),
  );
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
