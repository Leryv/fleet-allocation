import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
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

const SENSITIVE_PATTERNS: Array<{ label: string; regex: RegExp; dataOnly?: boolean }> = [
  { label: 'TODO_ placeholder', regex: /TODO_/ },
  { label: 'localhost reference', regex: /\blocalhost\b/i, dataOnly: true },
  { label: 'internal hostname', regex: /\b[a-z0-9-]+\.(?:local|internal|corp)\b/i },
  { label: 'password literal', regex: /\bpassword\s*[:=]\s*["'`][^"'`]+["'`]/i },
  { label: 'secret literal', regex: /\bsecret\s*[:=]\s*["'`][^"'`]+["'`]/i },
  { label: 'api_key literal', regex: /\bapi_?key\s*[:=]\s*["'`][^"'`]+["'`]/i },
  { label: 'Bearer token', regex: /Bearer\s+[A-Za-z0-9._-]+/ },
  { label: 'SQL connection string', regex: /\b(?:Data Source=|jdbc:|Server=[^;\s]+;)/i },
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

interface Finding {
  file: string;
  rule: string;
  sample: string;
}

function scanDirectory(dir: string, target: 'data' | 'dist'): { files: number; findings: Finding[] } {
  const files = listFiles(dir);
  const findings: Finding[] = [];
  const ipv4Regex = target === 'data' ? DATA_IPV4_REGEX : DIST_PRIVATE_IPV4_REGEX;

  for (const file of files) {
    const raw = readFileSync(file, 'utf8');
    const text = stripWhitelisted(raw);
    const rel = relative(ROOT, file);

    const shouldCheckBannedWords = target === 'data' || rel.endsWith('.html');

    if (shouldCheckBannedWords) {
      for (const pattern of BANNED_WORD_PATTERNS) {
        const match = pattern.regex.exec(text);
        if (match) {
          findings.push({ file: rel, rule: pattern.label, sample: match[0] });
        }
      }
    }

    for (const pattern of SENSITIVE_PATTERNS) {
      if (target === 'dist' && rel.endsWith('.js') && pattern.dataOnly) {
        continue;
      }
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
const distResult = scanDirectory(DIST_DIR, 'dist');

console.log(
  `[check:content] src/data/: ${dataResult.files} files scanned, ${dataResult.findings.length} findings`,
);
console.log(
  `[check:content] dist/:     ${distResult.files} files scanned, ${distResult.findings.length} findings`,
);

const allFindings = [...dataResult.findings, ...distResult.findings];
if (allFindings.length > 0) {
  for (const finding of allFindings) {
    console.error(`  FAIL ${finding.file} — ${finding.rule} (${finding.sample})`);
  }
  process.exit(1);
}

console.log('[check:content] PASS — 0 findings.');
