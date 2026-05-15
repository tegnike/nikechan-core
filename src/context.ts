import { MEMORY_CLASS_IDS, ROLE_IDS } from './types.js';
import type { CoreBundle, CoreProfile, CoreSnapshot, MemoryClassId, RoleId } from './types.js';

const SNAPSHOT_SCHEMA_VERSION = 1;
const SECRET_PATTERN = /\b[A-Z][A-Z0-9_]*(?:TOKEN|SECRET|API_KEY|SERVICE_ROLE_KEY|PASSWORD)\b/;

export function buildRoleContext(bundle: CoreBundle, roleId: RoleId): string {
  const role = bundle.roles[roleId];
  return `## Nikechan Role
role: ${roleId}
label: ${role.label}
purpose: ${role.purpose}
requiresApproval: ${role.requiresApproval ? 'yes' : 'no'}

### Readable Memory
${formatMemoryList(bundle, role.read)}

### Writable Memory
${formatMemoryList(bundle, role.write)}

### Publishable Memory
${formatMemoryList(bundle, role.publish)}

### Deny
${role.deny.map((item) => `- ${item}`).join('\n') || '- none'}`;
}

export function buildProfilePrompt(bundle: CoreBundle, profile: CoreProfile): string {
  const fragments = profile.promptFragments
    .map((id) => bundle.prompts[id])
    .filter((text): text is string => Boolean(text?.trim()));

  return [
    bundle.identity.trim(),
    buildRoleContext(bundle, profile.role),
    ...fragments.map((fragment) => fragment.trim()),
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function buildSnapshot(bundle: CoreBundle, profileId: string): CoreSnapshot {
  validateCoreBundle(bundle);

  const profile = bundle.profiles[profileId];
  if (!profile) {
    throw new Error(`Unknown profile: ${profileId}`);
  }
  validateProfilePolicy(bundle, profile);

  const memoryClasses = Object.fromEntries(
    profile.includeMemoryClasses.map((id) => [id, bundle.memoryClasses[id]])
  ) as Partial<Record<MemoryClassId, (typeof bundle.memoryClasses)[MemoryClassId]>>;
  const forbiddenMemoryClasses = bundle.publicationPolicy.default.forbidMemoryClasses;

  const snapshot = {
    schemaVersion: SNAPSHOT_SCHEMA_VERSION,
    version: bundle.version,
    generatedAt: new Date().toISOString(),
    profileId: profile.id,
    surface: profile.surface,
    allowedMemoryClasses: profile.includeMemoryClasses,
    forbiddenMemoryClasses,
    dataAccessPolicyVersion: bundle.dataAccessPolicy.version,
    profile,
    identity: bundle.identity,
    role: {
      id: profile.role,
      ...bundle.roles[profile.role],
    },
    memoryClasses,
    publicationPolicy: bundle.publicationPolicy,
    dataAccessPolicy: bundle.dataAccessPolicy,
    prompt: buildProfilePrompt(bundle, profile),
  };

  validateSnapshot(snapshot);
  return snapshot;
}

export function canReadMemory(bundle: CoreBundle, roleId: RoleId, memoryClass: MemoryClassId): boolean {
  return bundle.roles[roleId].read.includes(memoryClass);
}

export function canPublishMemory(
  bundle: CoreBundle,
  roleId: RoleId,
  memoryClass: MemoryClassId
): boolean {
  return bundle.roles[roleId].publish.includes(memoryClass);
}

function formatMemoryList(bundle: CoreBundle, classes: MemoryClassId[]): string {
  if (classes.length === 0) {
    return '- none';
  }
  return classes
    .map((id) => `- ${id}: ${bundle.memoryClasses[id]?.description ?? ''}`)
    .join('\n');
}

export function validateCoreBundle(bundle: CoreBundle): void {
  for (const id of MEMORY_CLASS_IDS) {
    if (!bundle.memoryClasses[id]) {
      throw new Error(`Missing memory class definition: ${id}`);
    }
  }

  for (const id of ROLE_IDS) {
    if (!bundle.roles[id]) {
      throw new Error(`Missing role policy: ${id}`);
    }
  }

  for (const [roleId, role] of Object.entries(bundle.roles) as Array<[RoleId, CoreBundle['roles'][RoleId]]>) {
    assertMemoryList(`roles.${roleId}.read`, role.read);
    assertMemoryList(`roles.${roleId}.write`, role.write);
    assertMemoryList(`roles.${roleId}.publish`, role.publish);
  }

  assertMemoryList('publicationPolicy.default.forbidMemoryClasses', bundle.publicationPolicy.default.forbidMemoryClasses);

  for (const profile of Object.values(bundle.profiles)) {
    validateProfilePolicy(bundle, profile);
  }

  for (const entry of bundle.dataAccessPolicy.sourceMapping) {
    assertMemoryList(`sourceMapping.${entry.source}.memoryClasses`, entry.memoryClasses);
  }
}

export function validateProfilePolicy(bundle: CoreBundle, profile: CoreProfile): void {
  const role = bundle.roles[profile.role];
  if (!role) {
    throw new Error(`Profile ${profile.id} references unknown role: ${profile.role}`);
  }

  assertMemoryList(`profiles.${profile.id}.includeMemoryClasses`, profile.includeMemoryClasses);

  const notReadable = profile.includeMemoryClasses.filter((id) => !role.read.includes(id));
  if (notReadable.length) {
    throw new Error(
      `Profile ${profile.id} includes memory classes not readable by role ${profile.role}: ${notReadable.join(', ')}`
    );
  }

  const surfacePolicy = bundle.publicationPolicy.publicSurfaces[profile.surface];
  if (!surfacePolicy) {
    throw new Error(`Profile ${profile.id} references unknown publication surface: ${profile.surface}`);
  }

  const isInternalSurface = surfacePolicy.internalSurface === true;
  if (!isInternalSurface) {
    const forbidden = profile.includeMemoryClasses.filter((id) =>
      bundle.publicationPolicy.default.forbidMemoryClasses.includes(id)
    );
    if (forbidden.length) {
      throw new Error(
        `Public profile ${profile.id} includes forbidden memory classes: ${forbidden.join(', ')}`
      );
    }
  }

  if (profile.role !== 'assistant' && profile.includeMemoryClasses.includes('relationship')) {
    throw new Error(
      `Profile ${profile.id} includes raw relationship memory; use publicRelationship adapter output instead`
    );
  }
}

export function validateSnapshot(snapshot: CoreSnapshot): void {
  if (snapshot.schemaVersion !== SNAPSHOT_SCHEMA_VERSION) {
    throw new Error(`Unsupported snapshot schemaVersion: ${snapshot.schemaVersion}`);
  }

  if (snapshot.profileId !== snapshot.profile.id) {
    throw new Error(`Snapshot profileId mismatch: ${snapshot.profileId} != ${snapshot.profile.id}`);
  }

  if (snapshot.surface !== snapshot.profile.surface) {
    throw new Error(`Snapshot surface mismatch for profile ${snapshot.profileId}`);
  }

  if (snapshot.dataAccessPolicyVersion !== snapshot.dataAccessPolicy.version) {
    throw new Error(`Snapshot dataAccessPolicyVersion mismatch for profile ${snapshot.profileId}`);
  }

  const scanned = [
    snapshot.identity,
    snapshot.prompt,
    snapshot.profile.id,
    snapshot.profile.system,
    snapshot.profile.surface,
    ...snapshot.profile.localCache.items,
    ...snapshot.profile.asyncWrites,
  ].join('\n');

  if (SECRET_PATTERN.test(scanned)) {
    throw new Error(`Snapshot ${snapshot.profileId} contains a secret-like token name`);
  }
}

function assertMemoryList(label: string, values: readonly string[]): void {
  const allowed = new Set<string>(MEMORY_CLASS_IDS);
  const invalid = values.filter((value) => !allowed.has(value));
  if (invalid.length) {
    throw new Error(`${label} contains invalid memory classes: ${invalid.join(', ')}`);
  }
}
