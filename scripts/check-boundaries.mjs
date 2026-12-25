// 🧱 境界チェック: Discord 接続層以外は discord.js に依存しない
// 💡 discord.js を import してよいのは許可リストのファイルだけ。
// それ以外（コアロジック・設定・保存層）が依存したら失敗する。
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = join(root, "src");
const DISCORD_ALLOWED = new Set([
  "src/client.ts",
  "src/clientExecution.ts",
  "src/clientForms.ts",
  "src/clientInteractions.ts",
  "src/clientShared.ts",
  "src/commandDefinitions.ts",
  "src/forgeCommands.ts",
  "src/permissions.ts",
  "src/register.ts",
  "src/watchdog.ts",
]);

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (path.endsWith(".ts")) yield path;
  }
}

const problems = [];
let scanned = 0;
for (const file of walk(srcRoot)) {
  const rel = relative(root, file).split(sep).join("/");
  scanned += 1;
  const text = readFileSync(file, "utf8");
  if (/from\s+["']discord\.js["']/.test(text) && !DISCORD_ALLOWED.has(rel)) {
    problems.push(
      `${rel}: discord.js を import してよいファイルではありません`,
    );
  }
  // 💡 src からテストや生成物への逆依存も禁止する
  if (/from\s+["'][^"']*(?:tests?|dist)\//.test(text)) {
    problems.push(`${rel}: test/dist への依存があります`);
  }
}

if (scanned === 0) {
  console.error("境界チェックの対象ファイルが0件のため失敗として扱います");
  process.exit(1);
}
if (problems.length > 0) {
  console.error(`Boundary problems (${problems.length}):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`Boundary check OK (${scanned} files)`);
