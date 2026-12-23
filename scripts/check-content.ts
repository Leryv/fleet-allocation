import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const DATA_DIR = join(ROOT, 'src', 'data');
const DIST_DIR = join(ROOT, 'dist');

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.css',
  '.html',
  '.svg',
  '.json',
  '.txt',
]);

const WHITELIST_TOKENS = [
  'andikaibnumubarok1@gmail.com',
  '6281384271014',
  '813-8427-1014',
  'andikaim213',
  'andika-ibnu-mubarok',
];

const BANNED_WORD_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  'expert',
  'guru',
  'ninja',
  'rockstar',
  '10x',
  'world-class',
  'revolutionary',
  'cutting-edge',
  'best-in-class',
  'the best',
  'passionate',
  'synergy',
  'ahli',
  'terbaik',
  'revolusioner',
  '100% satisfaction',
  'years of experience',
].map((word) => ({
  label: `banned word "${word}"`,
  regex: new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
}));

const CONFIDENTIAL_NAME_REGEX =
  /\b(enesis|loginusa|taspen|digisign|ark\s*tms|arkfe|arkservice)\b/i;

const INFRA_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'SQL connection string', regex: /\b(?:Data Source=|jdbc:|Server=[^;\s]+;)/i },
];

const PROSE_SENSITIVE_PATTERNS: Array<{ label: string; regex: RegExp; dataOnly?: boolean }> = [
  { label: 'TODO_ placeholder', regex: /TODO_/ },
  { label: 'localhost reference', regex: /\blocalhost\b/i, dataOnly: true },
  { label: 'internal hostname', regex: /\b[a-z0-9-]+\.(?:local|internal|corp)\b/i },
  { label: 'password literal', regex: /\bpassword\s*[:=]\s*["'`][^"'`]+["'`]/i },
  { label: 'secret literal', regex: /\bsecret\s*[:=]\s*["'`][^"'`]+["'`]/i },
  { label: 'api_key literal', regex: /\bapi_?key\s*[:=]\s*["'`][^"'`]+["'`]/i },
  { label: 'Bearer token', regex: /Bearer\s+[A-Za-z0-9._-]+/ },
];

const DATA_IPV4_REGEX =
  /\b(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}\b/;

const DIST_PRIVATE_IPV4_REGEX =
  /\b(?:10\.(?:\d{1,3}\.){2}\d{1,3}|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b/;

function listFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...listFiles(full));
    } else {
      const extIndex = entry.lastIndexOf('.');
      const ext = extIndex >= 0 ? entry.slice(extIndex).toLowerCase() : '';
      if (TEXT_EXTENSIONS.has(ext)) {
        out.push(full);
      }
    }
  }
  return out;
}

function stripWhitelisted(content: string): string {
  let sanitized = content;
  for (const token of WHITELIST_TOKENS) {
    sanitized = sanitized.split(token).join('');
  }
  return sanitized;
}

function isVendorChunk(filePath: string): boolean {
  const name = basename(filePath);
  return /^vendor-.*\.js$/i.test(name);
}

interface Finding {
  file: string;
  rule: string;
  sample: string;
}

function scanDirectory(
  dir: string,
  target: 'data' | 'src' | 'dist',
): { files: number; findings: Finding[] } {
  const files = listFiles(dir);
  const findings: Finding[] = [];
  const ipv4Regex = target === 'dist' ? DIST_PRIVATE_IPV4_REGEX : DATA_IPV4_REGEX;

  for (const file of files) {
    const raw = readFileSync(file, 'utf8');
    const text = stripWhitelisted(raw);
    const rel = relative(ROOT, file);
    const vendor = target === 'dist' && isVendorChunk(file);

    // Always scan ALL dist/ files (including vendor-*.js) for private IPv4 and SQL strings.
    if (target === 'dist' || target === 'data') {
      for (const pattern of INFRA_PATTERNS) {
        const match = pattern.regex.exec(text);
        if (match) {
          findings.push({ file: rel, rule: pattern.label, sample: match[0] });
        }
      }

      const ipMatch = ipv4Regex.exec(text);
      if (ipMatch) {
        findings.push({ file: rel, rule: 'IPv4 address', sample: ipMatch[0] });
      }
    }

    // Skip vendor-*.js for prose checks (banned hype words, confidential names, localhost, etc.).
    if (vendor) {
      continue;
    }

    // Always check confidential reference names across src/, src/data/, and non-vendor dist/.
    const confidentialMatch = CONFIDENTIAL_NAME_REGEX.exec(text);
    if (confidentialMatch) {
      findings.push({
        file: rel,
        rule: 'confidential reference name',
        sample: confidentialMatch[0],
      });
    }

    // Check banned hype words on src/data/, src/i18n/ (via src), dist/index.html, and dist/assets/index-*.js/css.
    const shouldCheckBannedWords =
      target === 'data' ||
      (target === 'src' && rel.includes('i18n')) ||
      (target === 'dist' &&
        (rel.endsWith('.html') ||
          /^index-.*\.(?:js|css)$/i.test(basename(file))));

    if (shouldCheckBannedWords) {
      for (const pattern of BANNED_WORD_PATTERNS) {
        const match = pattern.regex.exec(text);
        if (match) {
          findings.push({ file: rel, rule: pattern.label, sample: match[0] });
        }
      }
    }

    if (target === 'data' || target === 'dist') {
      for (const pattern of PROSE_SENSITIVE_PATTERNS) {
        if (target === 'dist' && rel.endsWith('.js') && pattern.dataOnly) {
          continue;
        }
        const match = pattern.regex.exec(text);
        if (match) {
          findings.push({ file: rel, rule: pattern.label, sample: match[0] });
        }
      }
    }
  }

  return { files: files.length, findings };
}

if (!existsSync(DATA_DIR)) {
  console.error(`ERROR: Missing directory ${DATA_DIR}`);
  process.exit(1);
}
if (!existsSync(DIST_DIR)) {
  console.error(`ERROR: Missing directory ${DIST_DIR}. Run "npm run build" first.`);
  process.exit(1);
}

const dataResult = scanDirectory(DATA_DIR, 'data');
const srcResult = scanDirectory(SRC_DIR, 'src');
const distResult = scanDirectory(DIST_DIR, 'dist');

console.log(
  `[check:content] src/data/: ${dataResult.files} files scanned, ${dataResult.findings.length} findings`,
);
console.log(
  `[check:content] src/:      ${srcResult.files} files scanned, ${srcResult.findings.length} findings`,
);
console.log(
  `[check:content] dist/:     ${distResult.files} files scanned, ${distResult.findings.length} findings`,
);

const allFindings = [
  ...dataResult.findings,
  ...srcResult.findings,
  ...distResult.findings,
];
if (allFindings.length > 0) {
  for (const finding of allFindings) {
    console.error(`  FAIL ${finding.file} — ${finding.rule} (${finding.sample})`);
  }
  process.exit(1);
}

console.log('[check:content] PASS — 0 findings.');
