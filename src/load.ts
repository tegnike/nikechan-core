import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  CoreBundle,
  DataAccessPolicy,
  CoreProfile,
  MemoryClassDefinition,
  MemoryClassId,
  PublicationPolicy,
  RoleId,
  RolePolicy,
} from './types.js';

const MODULE_DIR = dirname(fileURLToPath(import.meta.url));

export function findCoreRoot(startDir = process.cwd()): string {
  const candidates = [
    startDir,
    resolve(startDir, '..'),
    resolve(MODULE_DIR, '..'),
    resolve(MODULE_DIR, '..', '..'),
  ];
  const found = candidates.find((dir) => existsSync(join(dir, 'data/identity/base.md')));
  if (!found) {
    throw new Error('Could not locate nikechan-core root');
  }
  return found;
}

export function loadCoreBundle(rootDir = findCoreRoot()): CoreBundle {
  const identity = readText(rootDir, 'data/identity/base.md');
  const memoryClasses = readJson<Record<MemoryClassId, MemoryClassDefinition>>(
    rootDir,
    'data/memory/classes.json'
  );
  const roles = readJson<Record<RoleId, RolePolicy>>(rootDir, 'data/roles.json');
  const publicationPolicy = readJson<PublicationPolicy>(rootDir, 'data/policies/publication.json');
  const dataAccessPolicy = readDataAccessPolicy(rootDir);
  const prompts = readPromptFragments(rootDir);
  const profiles = readProfiles(rootDir);

  return {
    version: '0.1.0',
    rootDir,
    identity,
    memoryClasses,
    roles,
    publicationPolicy,
    dataAccessPolicy,
    prompts,
    profiles,
  };
}

function readText(rootDir: string, path: string): string {
  return readFileSync(join(rootDir, path), 'utf-8');
}

function readJson<T>(rootDir: string, path: string): T {
  return JSON.parse(readText(rootDir, path)) as T;
}

function readPromptFragments(rootDir: string): Record<string, string> {
  const dir = join(rootDir, 'data/prompts');
  return Object.fromEntries(
    readdirSync(dir)
      .filter((file) => file.endsWith('.md'))
      .map((file) => [file.replace(/\.md$/, ''), readFileSync(join(dir, file), 'utf-8')])
  );
}

function readProfiles(rootDir: string): Record<string, CoreProfile> {
  const dir = join(rootDir, 'data/profiles');
  return Object.fromEntries(
    readdirSync(dir)
      .filter((file) => file.endsWith('.json'))
      .map((file) => {
        const profile = JSON.parse(readFileSync(join(dir, file), 'utf-8')) as CoreProfile;
        return [profile.id, profile];
      })
  );
}

function readDataAccessPolicy(rootDir: string): DataAccessPolicy {
  const sourceMapping = readJson<DataAccessPolicy['sourceMapping']>(
    rootDir,
    'data/access/source-mapping.json'
  );
  const registry = readJson<DataAccessPolicy['registry']>(
    rootDir,
    'data/access/registry.json'
  );
  return {
    version: 1,
    sourceMapping,
    registry,
  };
}
