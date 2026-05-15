import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildSnapshot, loadCoreBundle } from '../src/index.js';

interface Args {
  profile: string;
  out: string;
}

function parseArgs(argv: string[]): Args {
  const args: Partial<Args> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--profile') {
      args.profile = argv[++i];
    } else if (arg === '--out') {
      args.out = argv[++i];
    }
  }
  if (!args.profile || !args.out) {
    throw new Error('Usage: npm run snapshot -- --profile <profile-id> --out <output-dir>');
  }
  return args as Args;
}

const args = parseArgs(process.argv.slice(2));
const bundle = loadCoreBundle();
const snapshot = buildSnapshot(bundle, args.profile);

mkdirSync(args.out, { recursive: true });
writeFileSync(join(args.out, 'snapshot.json'), `${JSON.stringify(snapshot, null, 2)}\n`);
writeFileSync(join(args.out, 'prompt.md'), `${snapshot.prompt.trim()}\n`);
writeFileSync(
  join(args.out, 'version.json'),
  `${JSON.stringify(
    {
      version: snapshot.version,
      generatedAt: snapshot.generatedAt,
      profile: snapshot.profile.id,
      system: snapshot.profile.system,
      role: snapshot.profile.role,
    },
    null,
    2
  )}\n`
);

console.log(`Generated ${args.profile} snapshot at ${args.out}`);

