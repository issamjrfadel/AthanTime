#!/usr/bin/env node
/**
 * AthanTime One-Command Release & Update Publisher
 *
 * Examples:
 *   npm run release                                  # Interactive mode
 *   npm run release -- patch "Fix tray tooltip"      # Bump patch, update changelogs, commit & tag
 *   npm run release -- minor --ci "Add new reciter"  # Same + push commit & tag (GitHub Actions builds & publishes)
 *   npm run release -- patch --publish "Hotfix"      # Same + build & upload directly from this PC (requires GH_TOKEN)
 *   npm run release -- 1.2.0 --local "Big update"    # Bump & build locally without git push
 *   npm run release -- patch --title "Audio Fixes" "Fixed mute restore" "Faster startup"
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const PKG_PATH = path.join(ROOT, 'package.json');
const PKG_LOCK_PATH = path.join(ROOT, 'package-lock.json');
const CHANGELOG_JSON_PATH = path.join(ROOT, 'src', 'data', 'changelog.json');
const CHANGELOG_MD_PATH = path.join(ROOT, 'CHANGELOG.md');

function run(cmd, options = {}) {
  console.log(`\n> ${cmd}`);
  return execSync(cmd, { cwd: ROOT, stdio: 'inherit', ...options });
}

function bumpVersion(current, bump) {
  if (/^\d+\.\d+\.\d+$/.test(bump)) return bump;
  const parts = current.split('.').map((n) => parseInt(n, 10) || 0);
  if (bump === 'major') return `${parts[0] + 1}.0.0`;
  if (bump === 'minor') return `${parts[0]}.${parts[1] + 1}.0`;
  if (bump === 'patch') return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  throw new Error(`Invalid version bump "${bump}". Use patch, minor, major, or X.Y.Z.`);
}

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));
}

function parseArgs(argv) {
  const opts = {
    bump: null,
    title: '',
    notes: [],
    mode: null, // 'ci' | 'publish' | 'local' | 'tag-only'
    dryRun: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--ci') opts.mode = 'ci';
    else if (arg === '--publish') opts.mode = 'publish';
    else if (arg === '--local') opts.mode = 'local';
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--title' && argv[i + 1]) {
      opts.title = argv[++i];
    } else if (arg === '--help' || arg === '-h') {
      console.log(`
AthanTime Release Script
Usage:
  npm run release                                        Interactive wizard
  npm run release -- <patch|minor|major|X.Y.Z> [options] "Change 1" "Change 2"

Options:
  --title "Release Title"   Optional title for this release
  --ci                      Commit, tag vX.Y.Z, and push to GitHub (triggers GitHub Actions auto-build & publish)
  --publish                 Build Windows installer on this PC and publish directly to GitHub Releases (needs GH_TOKEN)
  --local                   Update version & changelogs and build Windows installer locally (no push/publish)
  --dry-run                 Preview changes without modifying files
`);
      process.exit(0);
    } else if (!opts.bump && /^(patch|minor|major|\d+\.\d+\.\d+)$/.test(arg)) {
      opts.bump = arg;
    } else if (!arg.startsWith('--')) {
      opts.notes.push(arg);
    }
  }
  return opts;
}

function updateChangelogMarkdown(version, date, title, notes) {
  const bullets = notes.map((n) => `- ${n}`).join('\n');
  const section = `## [${version}] - ${date}\n### ${title}\n${bullets}\n`;

  if (!fs.existsSync(CHANGELOG_MD_PATH)) {
    fs.writeFileSync(
      CHANGELOG_MD_PATH,
      `# Changelog\n\nAll notable changes to **AthanTime** are documented in this file.\n\n${section}`,
      'utf8'
    );
    return;
  }

  const existing = fs.readFileSync(CHANGELOG_MD_PATH, 'utf8');
  const firstHeadingIdx = existing.indexOf('\n## ');
  if (firstHeadingIdx !== -1) {
    const updated =
      existing.slice(0, firstHeadingIdx + 1) +
      section +
      '\n' +
      existing.slice(firstHeadingIdx + 1);
    fs.writeFileSync(CHANGELOG_MD_PATH, updated, 'utf8');
  } else {
    fs.writeFileSync(CHANGELOG_MD_PATH, `${existing.trimEnd()}\n\n${section}`, 'utf8');
  }
}

async function main() {
  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
  const currentVersion = pkg.version;
  const opts = parseArgs(process.argv.slice(2));

  let rl = null;
  const ensureRl = () => {
    if (!rl) {
      rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    }
    return rl;
  };

  try {
    console.log(`\nAthanTime Release Helper (current version: v${currentVersion})`);

    if (!opts.bump) {
      const answer = await ask(
        ensureRl(),
        `Version bump [patch (${bumpVersion(currentVersion, 'patch')}) / minor (${bumpVersion(currentVersion, 'minor')}) / major (${bumpVersion(currentVersion, 'major')}) / X.Y.Z]: `
      );
      opts.bump = answer || 'patch';
    }

    const nextVersion = bumpVersion(currentVersion, opts.bump);
    const today = new Date().toISOString().slice(0, 10);

    if (!opts.title) {
      if (opts.notes.length === 0) {
        opts.title = (await ask(ensureRl(), `Release title (default: "Version ${nextVersion}"): `)) || `Version ${nextVersion}`;
      } else {
        opts.title = `Version ${nextVersion}`;
      }
    }

    if (opts.notes.length === 0) {
      console.log('Enter changelog bullet points (one per line, empty line to finish):');
      while (true) {
        const line = await ask(ensureRl(), '  - ');
        if (!line) break;
        opts.notes.push(line);
      }
      if (opts.notes.length === 0) {
        opts.notes.push(`General improvements and bug fixes in v${nextVersion}`);
      }
    }

    if (!opts.mode) {
      const modeAnswer = await ask(
        ensureRl(),
        'Deploy method? [1] Push tag for GitHub Actions (--ci)  [2] Build & publish from this PC (--publish)  [3] Build locally only (--local) [default: 1]: '
      );
      if (modeAnswer === '2') opts.mode = 'publish';
      else if (modeAnswer === '3') opts.mode = 'local';
      else opts.mode = 'ci';
    }

    console.log('\nRelease Summary:');
    console.log(`  Version : v${currentVersion} -> v${nextVersion}`);
    console.log(`  Date    : ${today}`);
    console.log(`  Title   : ${opts.title}`);
    console.log(`  Mode    : ${opts.mode}`);
    console.log('  Changes :');
    opts.notes.forEach((n) => console.log(`    - ${n}`));

    if (opts.dryRun) {
      console.log('\n[dry-run] No files were modified.');
      return;
    }

    // 1. Update package.json & package-lock.json
    pkg.version = nextVersion;
    fs.writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
    if (fs.existsSync(PKG_LOCK_PATH)) {
      const pkgLock = JSON.parse(fs.readFileSync(PKG_LOCK_PATH, 'utf8'));
      pkgLock.version = nextVersion;
      if (pkgLock.packages && pkgLock.packages['']) {
        pkgLock.packages[''].version = nextVersion;
      }
      fs.writeFileSync(PKG_LOCK_PATH, JSON.stringify(pkgLock, null, 2) + '\n', 'utf8');
    }

    // 2. Update src/data/changelog.json
    const changelogArr = fs.existsSync(CHANGELOG_JSON_PATH)
      ? JSON.parse(fs.readFileSync(CHANGELOG_JSON_PATH, 'utf8'))
      : [];
    const filtered = changelogArr.filter((e) => e.version !== nextVersion);
    filtered.unshift({
      version: nextVersion,
      date: today,
      title: opts.title,
      changes: opts.notes
    });
    fs.writeFileSync(CHANGELOG_JSON_PATH, JSON.stringify(filtered, null, 2) + '\n', 'utf8');

    // 3. Update CHANGELOG.md
    updateChangelogMarkdown(nextVersion, today, opts.title, opts.notes);
    console.log(`\nUpdated package.json, src/data/changelog.json, and CHANGELOG.md to v${nextVersion}.`);

    // 4. Execute selected deployment mode
    if (opts.mode === 'local') {
      run('npm run pack:win');
      console.log(`\nLocal build complete! Check release/AthanTime Setup ${nextVersion}.exe`);
      return;
    }

    // Commit and tag
    run('git add package.json package-lock.json src/data/changelog.json CHANGELOG.md');
    run(`git commit -m "Release v${nextVersion}: ${opts.title.replace(/"/g, '\\"')}"`);
    run(`git tag -a v${nextVersion} -m "AthanTime v${nextVersion}"`);

    if (opts.mode === 'ci') {
      run('git push origin HEAD');
      run(`git push origin v${nextVersion}`);
      console.log(
        `\nTag v${nextVersion} pushed! GitHub Actions is now building & publishing the release at:\n` +
          `  https://github.com/issamjrfadel/AthanTime/actions\n` +
          `Installed AthanTime apps will automatically detect v${nextVersion} once published.`
      );
    } else if (opts.mode === 'publish') {
      if (!process.env.GH_TOKEN) {
        console.error('\nERROR: GH_TOKEN environment variable is required for --publish.');
        console.error('Set it in PowerShell with: $env:GH_TOKEN="ghp_your_token_here"');
        console.error('Or push the tag with: git push origin HEAD && git push origin v' + nextVersion);
        process.exit(1);
      }
      run('npm run publish:win');
      run('git push origin HEAD');
      run(`git push origin v${nextVersion}`);
      console.log(`\nPublished AthanTime v${nextVersion} directly to GitHub Releases!`);
    }
  } finally {
    if (rl) rl.close();
  }
}

main().catch((err) => {
  console.error('\nRelease failed:', err.message);
  process.exit(1);
});
