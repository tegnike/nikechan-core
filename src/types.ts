export const MEMORY_CLASS_IDS = [
  'identity',
  'personal',
  'public',
  'world',
  'relationship',
  'operational',
] as const;

export type MemoryClassId = (typeof MEMORY_CLASS_IDS)[number];

export const ROLE_IDS = ['assistant', 'social', 'world', 'streamer', 'support', 'mascot'] as const;

export type RoleId = (typeof ROLE_IDS)[number];

export interface MemoryClassDefinition {
  description: string;
}

export interface RolePolicy {
  label: string;
  purpose: string;
  read: MemoryClassId[];
  write: MemoryClassId[];
  publish: MemoryClassId[];
  requiresApproval: boolean;
  deny: string[];
}

export interface CoreProfile {
  id: string;
  system: string;
  role: RoleId;
  surface: string;
  latency: 'hot' | 'warm' | 'static';
  connectionMode: 'snapshot' | 'package' | 'package-or-db';
  promptFragments: string[];
  includeMemoryClasses: MemoryClassId[];
  localCache: {
    required: boolean;
    suggestedTtlSeconds: number;
    items: string[];
  };
  asyncWrites: string[];
}

export interface PublicationPolicy {
  version: number;
  default: {
    forbidMemoryClasses: MemoryClassId[];
    forbidPatterns: string[];
    requireFactCheckFor: string[];
  };
  publicSurfaces: Record<string, Record<string, unknown>>;
}

export interface SourceMappingEntry {
  source: string;
  memoryClasses: MemoryClassId[];
  visibility: string;
  surface: string;
  notes?: string;
}

export interface DataAccessRegistryEntry {
  profileId: string;
  readAllow: string[];
  readDeny: string[];
  writeAllow: string[];
  guards: string[];
}

export interface DataAccessPolicy {
  version: number;
  sourceMapping: SourceMappingEntry[];
  registry: DataAccessRegistryEntry[];
}

export interface CoreBundle {
  version: string;
  rootDir: string;
  identity: string;
  memoryClasses: Record<MemoryClassId, MemoryClassDefinition>;
  roles: Record<RoleId, RolePolicy>;
  publicationPolicy: PublicationPolicy;
  dataAccessPolicy: DataAccessPolicy;
  prompts: Record<string, string>;
  profiles: Record<string, CoreProfile>;
}

export interface CoreSnapshot {
  schemaVersion: number;
  version: string;
  generatedAt: string;
  profileId: string;
  surface: string;
  allowedMemoryClasses: MemoryClassId[];
  forbiddenMemoryClasses: MemoryClassId[];
  dataAccessPolicyVersion: number;
  profile: CoreProfile;
  identity: string;
  role: RolePolicy & { id: RoleId };
  memoryClasses: Partial<Record<MemoryClassId, MemoryClassDefinition>>;
  publicationPolicy: PublicationPolicy;
  dataAccessPolicy: DataAccessPolicy;
  prompt: string;
}
