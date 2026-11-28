#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const command = args[0] ?? 'auto';

const packageFile = 'package.json';
const changelogFile = 'CHANGELOG.md';

const capture = (cmd, cmdArgs) => execFileSync(cmd, cmdArgs, { encoding: 'utf8' }).trim();
const git = (...cmdArgs) => capture('git', cmdArgs);
const run = (cmd, cmdArgs) => execFileSync(cmd, cmdArgs, { stdio: 'inherit' });

const fail = (message) => {
  console.error(`\n  ✗ ${message}\n`);
  process.exit(1);
};

const refExists = (ref) => {
  try {
    git('rev-parse', '--verify', ref);
    return true;
  } catch {
    return false;
  }
};

const remoteTagExists = (tag) => {
  try {
    return Boolean(capture('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`]));
  } catch {
    return false;
  }
};

const latestTag = () => {
  try {
    return git('describe', '--tags', '--abbrev=0', '--match', 'v*');
  } catch {
    return '';
  }
};

const versionFromTag = (tag) => tag.replace(/^v/, '');

const parseVersion = (version) => {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) fail(`Versión inválida en package.json: ${version}`);
  return match.slice(1).map(Number);
};

const compareVersions = (a, b) => {
  const left = parseVersion(a);
  const right = parseVersion(b);
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return 0;
};

const bumpVersion = (version, level) => {
  let [major, minor, patch] = parseVersion(version);

  if (level === 'major') {
    major += 1;
    minor = 0;
    patch = 0;
  } else if (level === 'minor') {
    minor += 1;
    patch = 0;
  } else if (level === 'patch') {
    if (patch >= 10) {
      minor += 1;
      patch = 0;
    } else {
      patch += 1;
    }
  } else {
    fail(`Nivel de versión desconocido: ${level}`);
  }

  return `${major}.${minor}.${patch}`;
};

const analyzeLevel = (fromTag) => {
  const range = fromTag ? `${fromTag}..HEAD` : 'HEAD';
  const log = git('log', range, '--no-merges', '--pretty=format:%s%n%b');
  let level = 'patch';

  for (const rawLine of log.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/BREAKING CHANGE/.test(line) || /^[a-z]+(\([^)]+\))?!:/.test(line)) return 'major';
    if (/^(feat|docs)(\(|:!)/.test(line)) level = 'minor';
  }

  return level;
};

const packageJson = () => JSON.parse(readFileSync(packageFile, 'utf8'));

const writePackageVersion = (version) => {
  const text = readFileSync(packageFile, 'utf8');
  writeFileSync(packageFile, text.replace(/("version"\s*:\s*")[^"]+(")/, `$1${version}$2`));
};

const commitsSince = (fromTag) => {
  const range = fromTag ? `${fromTag}..HEAD` : 'HEAD';
  const output = git('log', range, '--no-merges', '--reverse', '--pretty=format:%H%x1f%s');

  if (!output) return [];

  return output.split('\n').map((line) => {
    const [sha, subject] = line.split('\x1f');
    return { sha, subject };
  });
};

const emojiFor = (subject) => {
  const type = subject.split(/[(!:]/)[0].trim();
  return (
    {
      feat: '🚀',
      fix: '🐛',
      docs: '📝',
      refactor: '♻️',
      chore: '🔧',
      perf: '⚡',
      style: '💄',
      test: '✅',
      ci: '👷',
      build: '📦',
    }[type] ?? '🔧'
  );
};

const buildChangelogEntry = (version) => {
  const fromTag = latestTag();
  const commits = commitsSince(fromTag);
  const today = new Date().toISOString().slice(0, 10);
  const lines = [`## [${version}] - ${today}`, ''];

  if (commits.length === 0) {
    lines.push('- 🔧 chore(release): herramientas de release', '');
    return `${lines.join('\n').trim()}\n\n`;
  }

  const highlights = commits.slice(0, 3).map((commit) => commit.subject);
  lines.push(
    `Highlights: ${highlights.join(' · ')}${
      commits.length > 3 ? ` and ${commits.length - 3} more changes` : ''
    }.`,
    '',
  );

  for (const commit of commits) {
    lines.push(`- ${emojiFor(commit.subject)} ${commit.subject} \`${commit.sha.slice(0, 7)}\``);

    const files = git('show', '--name-only', '--format=', '--no-renames', commit.sha)
      .split('\n')
      .filter(Boolean);

    for (const file of files) lines.push(`  - \`${file}\``);
    lines.push('');
  }

  return `${lines.join('\n').trim()}\n\n`;
};

const insertChangelogEntry = (entry) => {
  const text = readFileSync(changelogFile, 'utf8');
  const marker = '\n## [';
  const index = text.indexOf(marker);

  if (index === -1) {
    writeFileSync(changelogFile, `${text.trimEnd()}\n\n${entry}`);
    return;
  }

  const head = text.slice(0, index + 1).trimEnd();
  const rest = text.slice(index + 1);
  writeFileSync(changelogFile, `${head}\n\n${entry}${rest}`);
};

const changelogSection = (version) => {
  const text = readFileSync(changelogFile, 'utf8');
  const start = text.indexOf(`## [${version}]`);

  if (start === -1) return '';

  const next = text.indexOf('\n## [', start + 1);
  return (next === -1 ? text.slice(start) : text.slice(start, next)).trim();
};

const repoSlug = () => {
  try {
    return capture('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
  } catch {
    const remote = git('remote', 'get-url', 'origin');
    const match = /github\.com[:/](.+?)(?:\.git)?$/.exec(remote);
    return match ? match[1] : '';
  }
};

const compactNotes = (section, tag) => {
  if (section.length <= 90000) return section;

  const lines = section.split('\n');
  const kept = [];

  for (const line of lines) {
    if (line.startsWith('## ') || line.startsWith('Highlights:') || line.startsWith('- ')) {
      kept.push(line);
      if (kept.join('\n').length > 70000) break;
    }
  }

  const slug = repoSlug();
  if (slug) {
    kept.push('', `Full changelog: https://github.com/${slug}/blob/${tag}/CHANGELOG.md`);
  }

  return kept.join('\n');
};

const publish = (tag) => {
  if (!tag) fail('Falta el tag a publicar.');
  if (!remoteTagExists(tag)) fail(`El tag ${tag} no existe en origin.`);

  const version = versionFromTag(tag);
  const section = changelogSection(version);

  if (!section) fail(`No hay sección ## [${version}] en CHANGELOG.md.`);

  const body = compactNotes(section, tag);
  const dir = mkdtempSync(join(tmpdir(), 'release-notes-'));
  const notesFile = join(dir, 'notes.md');
  writeFileSync(notesFile, `${body}\n`);

  const latest = compareVersions(version, versionFromTag(latestTag() || tag)) >= 0;
  const exists = (() => {
    try {
      capture('gh', ['release', 'view', tag, '--json', 'tagName']);
      return true;
    } catch {
      return false;
    }
  })();

  if (exists) {
    run('gh', ['release', 'edit', tag, '--notes-file', notesFile]);
    console.log(`\n  ✓ Release ${tag} actualizado (${body.length} caracteres de notas).\n`);
    return;
  }

  run('gh', [
    'release',
    'create',
    tag,
    '--title',
    tag,
    '--notes-file',
    notesFile,
    '--verify-tag',
    latest ? '--latest' : '--latest=false',
  ]);
  console.log(`\n  ✓ Release ${tag} creado (${body.length} caracteres de notas).\n`);
};

const syncMain = () => {
  if (!refExists('refs/heads/main')) return;

  try {
    git('merge-base', '--is-ancestor', 'main', 'dev');
  } catch {
    fail('main no es ancestro de dev; sincronizá main a mano antes de releasear.');
  }

  git('checkout', 'main');
  try {
    git('merge', '--ff-only', 'dev');
  } finally {
    git('checkout', 'dev');
  }
  run('git', ['push', 'origin', 'main']);
};

const release = (requestedLevel) => {
  ensureClean();

  const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
  if (branch !== 'dev') fail(`Estás en '${branch}', no en 'dev'.`);

  git('fetch', 'origin');

  const fromTag = latestTag();
  const currentVersion = packageJson().version;

  if (fromTag && versionFromTag(fromTag) !== currentVersion) {
    fail(`package.json (${currentVersion}) no coincide con el último tag (${fromTag}).`);
  }

  const level = requestedLevel || analyzeLevel(fromTag);
  const nextVersion = bumpVersion(currentVersion, level);
  const tag = `v${nextVersion}`;

  if (refExists(`refs/tags/${tag}`)) fail(`El tag ${tag} ya existe.`);

  writePackageVersion(nextVersion);
  insertChangelogEntry(buildChangelogEntry(nextVersion));
  run('git', ['add', packageFile, changelogFile]);
  run('git', ['commit', '-m', `docs(changelog): ${tag}`]);

  syncMain();
  run('git', ['push', 'origin', 'dev']);
  run('git', ['tag', '-a', tag, '-m', tag]);
  run('git', ['push', 'origin', tag]);
  publish(tag);
};

const check = () => {
  const version = packageJson().version;
  const tag = `v${version}`;
  const latestSection = /^## \[(\d+\.\d+\.\d+)\]/m.exec(readFileSync(changelogFile, 'utf8'))?.[1];
  const problems = [];

  if (latestSection !== version) {
    problems.push(
      `CHANGELOG más reciente (${latestSection ?? 'sin sección'}) != package.json (${version})`,
    );
  }
  if (!refExists(`refs/tags/${tag}`)) problems.push(`Falta el tag local ${tag}`);
  if (!remoteTagExists(tag)) problems.push(`Falta el tag remoto ${tag}`);

  try {
    capture('gh', ['release', 'view', tag, '--json', 'tagName']);
  } catch {
    problems.push(`Falta el release de GitHub ${tag}`);
  }

  if (problems.length > 0) fail(problems.join('\n  - '));

  console.log(`\n  ✓ ${tag}: package, CHANGELOG, tag y release alineados.\n`);
};

const ensureClean = () => {
  if (git('status', '--porcelain')) {
    fail('El working tree tiene cambios; commiteá o limpiá antes de releasear.');
  }
};

const main = () => {
  switch (command) {
    case 'auto':
    case 'patch':
    case 'minor':
    case 'major':
      release(command === 'auto' ? undefined : command);
      break;
    case 'publish':
    case 'from-tag':
      publish(args[1] || latestTag());
      break;
    case 'check':
      check();
      break;
    default:
      console.log(`
Uso:
  node scripts/release.mjs [auto|patch|minor|major]
  node scripts/release.mjs publish [tag]
  node scripts/release.mjs check

  auto  Analiza los commits desde el último tag y elige el bump.
  patch Fuerza un patch (x.y.Z).
  minor Fuerza un minor (x.Y.0).
  major Fuerza un major (X.0.0).
  publish [tag]  Crea/actualiza la release de un tag ya subido.
  check  Verifica package, CHANGELOG, tag y release.
`);
      process.exit(command === 'help' ? 0 : 1);
  }
};

try {
  main();
} catch (error) {
  const detail = error?.stderr?.toString?.().trim() || error?.message || String(error);
  console.error(`\n  ✗ ${detail}\n`);
  process.exit(1);
}
