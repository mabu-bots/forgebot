// 🧪 テストを再帰的に全件実行する（glob やシェルのパス区切りに依存しない）
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const testsDir = join(root, "test");

// 📌 サブディレクトリも含めて *.test.ts を集める
function collect(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...collect(path));
    else if (entry.isFile() && entry.name.endsWith(".test.ts")) {
      files.push(path);
    }
  }
  return files;
}

const files = existsSync(testsDir) ? collect(testsDir).sort() : [];
if (files.length === 0) {
  console.error("テストファイルが0件のため失敗として扱います（test 配下）");
  process.exit(1);
}
console.log(`テストファイル ${files.length} 件を実行します`);

// 💡 TypeScript のまま実行するため tsx ローダーを読み込む。
// 引数は配列で渡し、空白を含むパスや Windows でも壊れないようにする
const result = spawnSync(
  process.execPath,
  ["--import", "tsx", "--test", ...process.argv.slice(2), ...files],
  { cwd: root, stdio: "inherit" },
);
if (result.error) {
  console.error(`テスト実行に失敗しました: ${result.error.message}`);
  process.exit(1);
}
process.exit(result.status ?? 1);
