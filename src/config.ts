// ⚙️ 環境変数から設定を読み込む
// 必須の DISCORD_TOKEN / DISCORD_CLIENT_ID が欠けていれば
// ConfigError を投げて起動を止める。任意項目は既定値に倒す。

// ❌ 設定が不正・不足している場合のエラー
export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

export interface ForgeConfig {
  token: string;
  clientId: string;
  guildId: string | null;
  disabled: boolean;
  dbPath: string;
}

const SNOWFLAKE = /^\d{17,20}$/;

// 🔍 Discord ID（17〜20桁の数字）であることを確認する
function requireSnowflake(name: string, value: string): string {
  if (!SNOWFLAKE.test(value)) {
    throw new ConfigError(
      `${name} は Discord の ID（17〜20桁の数字）でなければなりません`,
    );
  }
  return value;
}

// 🔍 全局停止スイッチを解釈する。不明値は「止めたつもりで止まらない」
// 事故を防ぐため黙って偽に倒さず、起動を止めて知らせる
function parseBooleanFlag(name: string, value: string | undefined): boolean {
  if (value === undefined) return false;
  const text = value.trim().toLowerCase();
  if (text === "" || text === "0" || text === "false" || text === "no") {
    return false;
  }
  if (text === "1" || text === "true" || text === "yes") return true;
  throw new ConfigError(
    `${name} の値が不明です（1 / true / yes / 0 / false / no のいずれか）`,
  );
}

// ⚙️ 環境変数を ForgeConfig へ変換する（必須不足は ConfigError）
export function loadConfig(env: NodeJS.ProcessEnv = process.env): ForgeConfig {
  const token = env.DISCORD_TOKEN?.trim() ?? "";
  const clientId = env.DISCORD_CLIENT_ID?.trim() ?? "";
  const missing: string[] = [];
  if (token === "") missing.push("DISCORD_TOKEN");
  if (clientId === "") missing.push("DISCORD_CLIENT_ID");
  if (missing.length > 0) {
    throw new ConfigError(
      `Missing required environment variable(s): ${missing.join(", ")}`,
    );
  }
  const guildId = env.DISCORD_GUILD_ID?.trim() ?? "";
  const dbPath = env.FORGE_DB_PATH?.trim() ?? "";
  return {
    token,
    clientId: requireSnowflake("DISCORD_CLIENT_ID", clientId),
    guildId:
      guildId === "" ? null : requireSnowflake("DISCORD_GUILD_ID", guildId),
    disabled: parseBooleanFlag("FORGE_DISABLED", env.FORGE_DISABLED),
    dbPath: dbPath === "" ? "data/forge.sqlite" : dbPath,
  };
}
