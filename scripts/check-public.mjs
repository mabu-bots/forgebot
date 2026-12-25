// 🔐 公開前スキャン: 秘密情報・個人インフラ情報の混入を検出する
// 💡 検出値はログへ再掲せず、場所（ファイル:行）と種別だけを表示する
// 💡 --history で HEAD から到達可能な全履歴の追加行も検査する
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set(["node_modules", "dist", ".git", "data"]);
const TEXT_EXT =
  /\.(ts|js|mjs|cjs|json|md|yml|yaml|sh|bat|cmd|sql|example|service|txt|toml|ini|conf)$/;
// 💡 拡張子のないテキストファイルも検査対象から漏らさない
const TEXT_NAMES = new Set([
  ".env.example",
  ".gitignore",
  ".gitattributes",
  ".editorconfig",
  ".node-version",
  ".prettierignore",
  "LICENSE",
]);

const SNOWFLAKE_ALLOWED = [
  /^(\d)\1{16,19}$/, // 💡 繰り返し数字の明らかなダミー
  /^10{15}\d{2}$/,
  /^20{15}\d{2}$/,
  /^1234567890\d{8,9}$/,
  /^9876543210\d{8,9}$/,
  /^111222333444555666$/,
];

// 🔐 個人インフラ名は断片から組み立て、このスクリプト自体に実名を残さない
const INFRA_NAME = new RegExp(
  ["tail" + "scale", "cono" + "ha", "\\.ts\\.net\\b"].join("|"),
  "i",
);

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (TEXT_EXT.test(entry) || TEXT_NAMES.has(entry)) yield path;
  }
}

// 🔍 1行を検査し、問題は「場所: 種別」だけを集める（値は出さない）
function scanLine(line, at, problems) {
  if (/discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]{20,}/.test(line)) {
    problems.push(`${at}: Discord webhook URL with token`);
  }
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(line)) {
    problems.push(`${at}: private key material`);
  }
  if (
    /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|github_pat_[A-Za-z0-9_]{20,}/.test(
      line,
    )
  ) {
    problems.push(`${at}: GitHub token`);
  }
  if (/\b[\w-]{24,}\.[\w-]{6}\.[\w-]{27,}\b/.test(line)) {
    problems.push(`${at}: Discord bot token shape`);
  }
  if (INFRA_NAME.test(line)) {
    problems.push(`${at}: personal infrastructure name`);
  }
  for (const match of line.matchAll(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)) {
    if (!match[0].startsWith("127.") && match[0] !== "0.0.0.0") {
      problems.push(`${at}: non-loopback IPv4`);
    }
  }
  for (const match of line.matchAll(/\b\d{17,20}\b/g)) {
    if (!SNOWFLAKE_ALLOWED.some((pattern) => pattern.test(match[0]))) {
      problems.push(`${at}: snowflake-like ID`);
    }
  }
}

const problems = [];
let scanned = 0;
for (const file of walk(root)) {
  const rel = relative(root, file).split(sep).join("/");
  if (rel === "package-lock.json" || rel === "scripts/check-public.mjs") {
    continue;
  }
  scanned += 1;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    scanLine(line, `${rel}:${index + 1}`, problems);
  });
}

if (process.argv.includes("--history")) {
  // 📨 履歴検査: 作業ツリーから消えても履歴に残る混入を拾う
  const patch = execFileSync(
    "git",
    ["log", "HEAD", "-p", "-U0", "--", ".", ":!package-lock.json"],
    { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
  );
  let commit = "?";
  let file = "";
  for (const line of patch.split("\n")) {
    if (line.startsWith("commit ")) commit = line.slice(7, 14);
    if (line.startsWith("+++ b/")) file = line.slice(6);
    if (!line.startsWith("+") || line.startsWith("+++")) continue;
    if (file === "scripts/check-public.mjs") continue;
    scanLine(line.slice(1), `history@${commit} ${file}`, problems);
  }
}

if (scanned === 0) {
  console.error("公開前スキャンの対象ファイルが0件のため失敗として扱います");
  process.exit(1);
}
if (problems.length > 0) {
  console.error(`Public-readiness problems (${problems.length}):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`Public-readiness scan OK (${scanned} files)`);
