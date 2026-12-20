#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type VersionLevel = 'major' | 'minor' | 'patch';
type Commit = { sha: string; subject: string };
type PackageMetadata = { version: string };

export class ReleaseManager {
  private static instance: ReleaseManager | undefined;

  private readonly packageFile = 'package.json';
  private readonly changelogFile = 'CHANGELOG.md';

  private constructor() {}

  
  public static getInstance(): ReleaseManager {
    ReleaseManager.instance ??= new ReleaseManager();
    return ReleaseManager.instance;
  }

  private capture(cmd: string, cmdArgs: string[]): string {
    return execFileSync(cmd, cmdArgs, { encoding: 'utf8' }).trim();
  }

  private git(...cmdArgs: string[]): string {
    return this.capture('git', cmdArgs);
  }

  private run(cmd: string, cmdArgs: string[]): void {
    execFileSync(cmd, cmdArgs, { stdio: 'inherit' });
  }

  private fail(message: string): never {
    console.error(`\n  ✗ ${message}\n`);
    process.exit(1);
  }

  private refExists(ref: string): boolean {
    try {
      this.git('rev-parse', '--verify', ref);
      return true;
    } catch {
      return false;
    }
  }

  private remoteTagExists(tag: string): boolean {
    return Boolean(this.git('ls-remote', '--tags', 'origin', `refs/tags/${tag}`));
  }

  private latestTag(): string {
    if (!this.git('tag', '--merged', 'HEAD', '--list', 'v*')) return '';
    return this.git('describe', '--tags', '--abbrev=0', '--match', 'v*');
  }

  private versionFromTag(tag: string): string {
    return tag.replace(/^v/, '');
  }

  private parseVersion(version: string): [number, number, number] {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) return this.fail(`Versión inválida en package.json: ${version}`);
    return [Number(match[1]), Number(match[2]), Number(match[3])];
  }

  private compareVersions(a: string, b: string): number {
    const left = this.parseVersion(a);
    const right = this.parseVersion(b);
    for (let index = 0; index < 3; index += 1) {
      if (left[index] !== right[index]) return left[index] - right[index];
    }
    return 0;
  }

  public bumpVersion(version: string, level: VersionLevel): string {
    let [major, minor, patch] = this.parseVersion(version);

    if (level === 'major') {
      major += 1;
      minor = 0;
      patch = 0;
    } else if (level === 'minor') {
      minor += 1;
      patch = 0;
    } else if (level === 'patch') {
      patch += 1;
    } else {
      this.fail(`Nivel de versión desconocido: ${level}`);
    }

    return `${major}.${minor}.${patch}`;
  }

  private analyzeLevel(fromTag: string): VersionLevel {
    const range = fromTag ? `${fromTag}..HEAD` : 'HEAD';
    const log = this.git('log', range, '--no-merges', '--pretty=format:%s%n%b');
    let level: VersionLevel = 'patch';

    for (const rawLine of log.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      if (/BREAKING CHANGE/.test(line) || /^[a-z]+(\([^)]+\))?!:/.test(line)) return 'major';
      if (/^(feat|docs)(\(|:!)/.test(line)) level = 'minor';
    }

    return level;
  }

  private packageJson(): PackageMetadata {
    const parsed: unknown = JSON.parse(readFileSync(this.packageFile, 'utf8'));
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('version' in parsed) ||
      typeof parsed.version !== 'string'
    ) {
      return this.fail('package.json no contiene una versión válida.');
    }
    return { version: parsed.version };
  }

  private writePackageVersion(version: string): void {
    const text = readFileSync(this.packageFile, 'utf8');
    writeFileSync(this.packageFile, text.replace(/("version"\s*:\s*")[^"]+(")/, `$1${version}$2`));
  }

  private commitsSince(fromTag: string): Commit[] {
    const range = fromTag ? `${fromTag}..HEAD` : 'HEAD';
    const output = this.git('log', range, '--no-merges', '--reverse', '--pretty=format:%H%x1f%s');

    if (!output) return [];

    return output.split('\n').map((line) => {
      const [sha = '', subject = ''] = line.split('\x1f');
      return { sha, subject };
    });
  }

  private emojiFor(subject: string): string {
    const type = subject.split(/[(!:]/)[0].trim();
    const emojis: Record<string, string> = {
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
    };
    return emojis[type] ?? '🔧';
  }

  private buildChangelogEntry(version: string): string {
    const fromTag = this.latestTag();
    const commits = this.commitsSince(fromTag);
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
      lines.push(
        `- ${this.emojiFor(commit.subject)} ${commit.subject} \`${commit.sha.slice(0, 7)}\``,
      );

      const files = this.git('show', '--name-only', '--format=', '--no-renames', commit.sha)
        .split('\n')
        .filter(Boolean);

      for (const file of files) lines.push(`  - \`${file}\``);
      lines.push('');
    }

    return `${lines.join('\n').trim()}\n\n`;
  }

  private insertChangelogEntry(entry: string): void {
    const text = readFileSync(this.changelogFile, 'utf8');
    const marker = '\n## [';
    const index = text.indexOf(marker);

    if (index === -1) {
      writeFileSync(this.changelogFile, `${text.trimEnd()}\n\n${entry}`);
      return;
    }

    const head = text.slice(0, index + 1).trimEnd();
    const rest = text.slice(index + 1);
    writeFileSync(this.changelogFile, `${head}\n\n${entry}${rest}`);
  }

  private changelogSection(version: string): string {
    const text = readFileSync(this.changelogFile, 'utf8');
    const start = text.indexOf(`## [${version}]`);

    if (start === -1) return '';

    const next = text.indexOf('\n## [', start + 1);
    return (next === -1 ? text.slice(start) : text.slice(start, next)).trim();
  }

  private repoSlug(): string {
    try {
      return this.capture('gh', [
        'repo',
        'view',
        '--json',
        'nameWithOwner',
        '-q',
        '.nameWithOwner',
      ]);
    } catch {
      const remote = this.git('remote', 'get-url', 'origin');
      const match = /github\.com[:/](.+?)(?:\.git)?$/.exec(remote);
      return match ? match[1] : '';
    }
  }

  private compactNotes(section: string, tag: string): string {
    if (section.length <= 90000) return section;

    const lines = section.split('\n');
    const kept: string[] = [];

    for (const line of lines) {
      if (line.startsWith('## ') || line.startsWith('Highlights:') || line.startsWith('- ')) {
        kept.push(line);
        if (kept.join('\n').length > 70000) break;
      }
    }

    const slug = this.repoSlug();
    if (slug) {
      kept.push('', `Full changelog: https://github.com/${slug}/blob/${tag}/CHANGELOG.md`);
    }

    return kept.join('\n');
  }

  private releaseExists(tag: string): boolean {
    try {
      this.capture('gh', ['release', 'view', tag, '--json', 'tagName']);
      return true;
    } catch {
      // Confirm absence through the release list so authentication and network failures surface.
    }

    const releases: unknown = JSON.parse(
      this.capture('gh', ['release', 'list', '--json', 'tagName', '--limit', '1000']),
    );
    if (!Array.isArray(releases))
      return this.fail('GitHub devolvió una lista de releases inválida.');
    return releases.some(
      (release: unknown) =>
        typeof release === 'object' &&
        release !== null &&
        'tagName' in release &&
        release.tagName === tag,
    );
  }

  private publish(tag: string): void {
    if (!tag) this.fail('Falta el tag a publicar.');
    if (!this.remoteTagExists(tag)) this.fail(`El tag ${tag} no existe en origin.`);

    const version = this.versionFromTag(tag);
    const section = this.changelogSection(version);

    if (!section) this.fail(`No hay sección ## [${version}] en CHANGELOG.md.`);

    const body = this.compactNotes(section, tag);
    const dir = mkdtempSync(join(tmpdir(), 'release-notes-'));
    const notesFile = join(dir, 'notes.md');
    try {
      writeFileSync(notesFile, `${body}\n`);

      const latest =
        this.compareVersions(version, this.versionFromTag(this.latestTag() || tag)) >= 0;
      if (this.releaseExists(tag)) {
        this.run('gh', ['release', 'edit', tag, '--notes-file', notesFile]);
        console.log(`\n  ✓ Release ${tag} actualizado (${body.length} caracteres de notas).\n`);
        return;
      }

      this.run('gh', [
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
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  private syncMain(): void {
    if (!this.refExists('refs/heads/main')) return;

    try {
      this.git('merge-base', '--is-ancestor', 'main', 'dev');
    } catch {
      this.fail('main no es ancestro de dev; sincronizá main a mano antes de releasear.');
    }

    this.git('checkout', 'main');
    try {
      this.git('merge', '--ff-only', 'dev');
    } finally {
      this.git('checkout', 'dev');
    }
    this.run('git', ['push', 'origin', 'main']);
  }

  private release(requestedLevel?: VersionLevel): void {
    this.ensureClean();

    const branch = this.git('rev-parse', '--abbrev-ref', 'HEAD');
    if (branch !== 'dev') this.fail(`Estás en '${branch}', no en 'dev'.`);

    this.git('fetch', 'origin');

    const fromTag = this.latestTag();
    const currentVersion = this.packageJson().version;

    if (fromTag && this.versionFromTag(fromTag) !== currentVersion) {
      this.fail(`package.json (${currentVersion}) no coincide con el último tag (${fromTag}).`);
    }

    const level = requestedLevel || this.analyzeLevel(fromTag);
    const nextVersion = this.bumpVersion(currentVersion, level);
    const tag = `v${nextVersion}`;

    if (this.refExists(`refs/tags/${tag}`)) this.fail(`El tag ${tag} ya existe.`);
    if (this.remoteTagExists(tag)) this.fail(`El tag ${tag} ya existe en origin.`);

    this.writePackageVersion(nextVersion);
    this.insertChangelogEntry(this.buildChangelogEntry(nextVersion));
    this.run('git', ['add', this.packageFile, this.changelogFile]);
    this.run('git', ['commit', '-m', `docs(changelog): ${tag}`]);

    this.syncMain();
    this.run('git', ['push', 'origin', 'dev']);
    this.run('git', ['tag', '-a', tag, '-m', tag]);
    this.run('git', ['push', 'origin', tag]);
    this.publish(tag);
  }

  private check(): void {
    const version = this.packageJson().version;
    const tag = `v${version}`;
    const latestSection = /^## \[(\d+\.\d+\.\d+)\]/m.exec(
      readFileSync(this.changelogFile, 'utf8'),
    )?.[1];
    const problems: string[] = [];

    if (latestSection !== version) {
      problems.push(
        `CHANGELOG más reciente (${latestSection ?? 'sin sección'}) != package.json (${version})`,
      );
    }
    if (!this.refExists(`refs/tags/${tag}`)) problems.push(`Falta el tag local ${tag}`);
    if (!this.remoteTagExists(tag)) problems.push(`Falta el tag remoto ${tag}`);

    if (!this.releaseExists(tag)) problems.push(`Falta el release de GitHub ${tag}`);

    if (problems.length > 0) this.fail(problems.join('\n  - '));

    console.log(`\n  ✓ ${tag}: package, CHANGELOG, tag y release alineados.\n`);
  }

  private ensureClean(): void {
    if (this.git('status', '--porcelain')) {
      this.fail('El working tree tiene cambios; commiteá o limpiá antes de releasear.');
    }
  }

  public main(args: string[] = process.argv.slice(2)): void {
    try {
      process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'));

      const command = args[0] ?? 'auto';
      switch (command) {
        case 'auto':
        case 'patch':
        case 'minor':
        case 'major':
          this.release(command === 'auto' ? undefined : command);
          break;
        case 'publish':
        case 'from-tag':
          this.publish(args[1] ?? this.latestTag());
          break;
        case 'check':
          this.check();
          break;
        default:
          console.log(`
Uso:
    bun run release -- [auto|patch|minor|major]
    bun run release:publish -- [tag]
    bun run release:check

  auto  Analiza los commits desde el último tag y elige el bump.
  patch Fuerza un patch (x.y.Z).
  minor Fuerza un minor (x.Y.0).
  major Fuerza un major (X.0.0).
  publish [tag]  Crea/actualiza la release de un tag ya subido.
  check  Verifica package, CHANGELOG, tag y release.
`);
          process.exit(command === 'help' ? 0 : 1);
      }
    } catch (error) {
      const stderr =
        error instanceof Error && 'stderr' in error && Buffer.isBuffer(error.stderr)
          ? error.stderr.toString().trim()
          : '';
      const detail = stderr || (error instanceof Error ? error.message : String(error));
      console.error(`\n  ✗ ${detail}\n`);
      process.exit(1);
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ReleaseManager.getInstance().main();
}
