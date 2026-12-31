# ⚒️ FORGE (forgebot)

[日本語](README.md) | [English](README.en.md)

A Discord bot, designed to be run publicly, that lets users create their own
commands and automations. The core is a single data format called a
**Blueprint**: custom commands and automations alike are stored and executed
as Blueprints. Share codes, per-server memory and affinity, plugins, and a
template gallery are implemented. The terms of service and privacy policy
are in [docs/legal/terms.md](docs/legal/terms.md) and
[docs/legal/privacy.md](docs/legal/privacy.md) (Japanese).

Note: the bot's user-facing messages are in Japanese.

| Item           | Detail                                          |
| -------------- | ----------------------------------------------- |
| Version        | v1.0.0                                          |
| Status         | Not deployed (no Discord app/token created yet) |
| Hosted at      | –                                               |
| Implementation | TypeScript (Node.js 22+, discord.js 14)         |
| Changelog      | [CHANGELOG.md](CHANGELOG.md)                    |
| Design notes   | [DESIGN.md](DESIGN.md)                          |

## 📖 Overview

```
Blueprint = Trigger + Conditions + Actions + Presentation
```

- A custom command is a Blueprint whose Trigger is Slash
- An automation is a Blueprint whose Trigger is a reaction or a schedule
- Plugins integrate by adding new Condition / Action block types

FORGE itself is a tool without a persona. It does not perform a tone of
voice; only presentation (color, prefix, embed format) is treated as
Presentation.

## ✨ Features

### Creating Blueprints

`/forge create` opens a modal with these four fields.

| Field              | Detail                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------- |
| Command name       | 1-32 characters. Lowercase letters, digits, hyphens, underscores (Japanese allowed)                        |
| Reply template     | Placeholders such as `{user}`, `{server}`, `{count:key}`, `{memory:key}`, `{random:1-100}`, `{choice:A,B}` |
| Cooldown (seconds) | Optional. Integer from 0 to 86400                                                                          |
| Counter key        | Optional. When set, that counter is incremented by 1 before rendering on each run                          |

On submit, a rendered preview (with the counter shown at its post-increment
value, without changing real data) and Save / Cancel buttons appear. Data is
only written to the store when saved. Pending confirmations expire after
10 minutes, and only the creator can operate the buttons. The Blueprint
limit is 100 per guild.

### Automations

`/forge auto create` walks through trigger type selection → destination
channel selection → modal. Saving follows the same flow as Blueprint
creation (preview → Save / Cancel).

| Trigger  | Detail                                                                                                                                                                                                   |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reaction | When a message's reaction count reaches the threshold, sends the template to the destination channel. With an emoji specified, that emoji's count is used; blank means the total. Fires once per message |
| Schedule | Sends the template to the destination channel at a time (HH:MM, with timezone) or at an interval (minutes). The last run time is stored so restarts do not double-fire                                   |

Automation templates can use `{messageUrl}` (URL of the triggering message)
and `{reactionCount}` (the reaction count used for the decision) in addition
to `{user}` and `{server}`.

A member-join trigger is not implemented. Detecting `GuildMemberAdd`
requires the privileged `GuildMembers` intent, and FORGE has a policy of not
using privileged intents (see [DESIGN.md](DESIGN.md)).

### Share codes

`/forge share <name>` shows a Blueprint as a share code.

```
FORGE1-<checksum>-<base64url of gzip-compressed JSON>
```

The checksum is the first 8 hex digits of the payload's SHA-256, and
tampered codes are rejected on import. Long codes are attached as a `.txt`
file.

`/forge import` imports a share code. A new name can optionally be given.
Destination channel IDs contained in automation Blueprints are not used
as-is; on import, a channel in the importing guild is selected instead
(re-mapping is mandatory). Slash Blueprints go through the usual
preview → save flow.

### Memory and affinity

Admins register candidates with `/forge memory propose`, and only memories
approved with `/forge memory approve` are stored and referenceable from
templates via `{memory:key}`. Reject with `/forge memory reject`, delete
with `/forge memory delete`.

Messages that fired a reaction automation are also automatically proposed
as quote candidates with their body as-is (key `reaction-<message ID>`).
There is at most one candidate per message, and approved/rejected memories
are never overwritten by auto-proposals. Bot messages, empty bodies, and
bodies over the limit (500 characters) are not proposed. Use
`/forge memory auto-disable` to turn this off per guild.

Affinity is a pure function computing a stage (1-5) from the total Blueprint
run count and days of operation, shown by `/forge status`. Stages never lock
basic features; they are used for expression only.

### Plugins

A plugin provides new Condition / Action block types. Each directory under
`plugins/` is one plugin; `manifest.json` (name, provided block types,
permission declarations) is required and `index.mjs` provides the handlers.
Plugin exceptions are isolated per block and do not bring down the bot.
Per-guild enablement is managed with `/forge plugin enable / disable`. A
sample `dice` plugin (condition `diceAtLeast` / action `rollDice`) is
bundled. In a Blueprint it is used as
`{ "type": "plugin", "plugin": "dice", "block": "rollDice", "params": {} }`.

### Template gallery

The official template set is bundled in `templates/gallery.json`. List it
with `/forge template list` and import a template as a Blueprint with
`/forge template use <id>`.

## 📝 Commands

All admin commands re-check the `ManageGuild` permission in the handler and
cannot be run in DMs.

| Command                                        | Description                                                                                                                                       |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/forge status`                                | Shows Blueprint / Variable / Counter counts and total runs, approved memory count, affinity stage and days of operation, and enabled plugin count |
| `/forge create`                                | Create a Blueprint via modal (see ✨ Features)                                                                                                    |
| `/forge list`                                  | List the guild's Blueprints (name, trigger, action count). Automations are included with their trigger type                                       |
| `/forge auto create`                           | Create an automation (see ✨ Features)                                                                                                            |
| `/forge share <name>`                          | Show a Blueprint's share code (see ✨ Features). Name autocomplete is available                                                                   |
| `/forge import`                                | Import a Blueprint from a share code (see ✨ Features)                                                                                            |
| `/forge edit <name>`                           | Edit a Blueprint that fits the creation form, in a pre-filled modal. Automations keep their destination channel. Name autocomplete is available   |
| `/forge delete <name>`                         | Delete a Blueprint after a confirmation button. Automations can be deleted too. Name autocomplete is available                                    |
| `/forge memory propose <key> <kind> <content>` | Register a memory candidate (kind: quote / anniversary / memo). Candidates cannot be referenced from templates until approved                     |
| `/forge memory list [status]`                  | List memories with their approval status                                                                                                          |
| `/forge memory approve <key>`                  | Approve a candidate. Approved memories can be referenced via `{memory:key}`                                                                       |
| `/forge memory reject <key>`                   | Reject a candidate                                                                                                                                |
| `/forge memory delete <key>`                   | Delete a memory                                                                                                                                   |
| `/forge memory auto-enable` / `auto-disable`   | Enable/disable automatic memory proposals when a reaction threshold is reached (enabled by default)                                               |
| `/forge plugin list`                           | Show loaded plugins and their per-guild enabled/disabled state                                                                                    |
| `/forge plugin enable <name>` / `disable`      | Enable/disable a plugin in that guild                                                                                                             |
| `/forge template list`                         | Show the bundled official template set                                                                                                            |
| `/forge template use <id> [name]`              | Import a template as a Blueprint. Automation templates re-select the destination channel                                                          |
| `/forge data export`                           | Export the guild's data (Blueprints, variables, counters, memories, growth, plugin enablement) as a JSON file                                     |
| `/forge data delete`                           | Delete all of the guild's data after a confirmation button                                                                                        |
| `/c <name>`                                    | Look up and run the guild's Blueprint by name                                                                                                     |

## 🚀 Setup

Requirements: Node.js 22 or later.

```sh
npm ci
cp .env.example .env   # fill in DISCORD_TOKEN and DISCORD_CLIENT_ID
set -a; source .env; set +a   # .env is not loaded automatically, so export it
npm run register       # register /forge and /c to the development guild (DISCORD_GUILD_ID required)
npm run build
npm start
```

`.env` is not loaded automatically by the bot (no dotenv dependency).
Export it as above, or use the pm2 template (`ecosystem.config.cjs`, which
reads `.env` and passes it through). On Node.js versions below 24,
`node:sqlite` may require `--experimental-sqlite`; the pm2 template adds it
automatically. Required intents are `Guilds` / `GuildMessages` /
`GuildMessageReactions`; no privileged intents are used.

### 🔨 One-command build

A script runs dependency installation → type check → build → tests in one
command. On failure it stops at that step and shows where it failed.

```bat
build.bat
```

```sh
./build.sh
```

### Environment variables

| Variable            | Required | Description                                        |
| ------------------- | -------- | -------------------------------------------------- |
| `DISCORD_TOKEN`     | ✅       | Bot token                                          |
| `DISCORD_CLIENT_ID` | ✅       | Application client ID                              |
| `DISCORD_GUILD_ID`  | –        | Development guild ID for command registration      |
| `FORGE_DISABLED`    | –        | `1` / `true` / `yes` stops execution in all guilds |
| `FORGE_DB_PATH`     | –        | SQLite path (default: `data/forge.sqlite`)         |

## 🔄 Operations

- Data is stored in SQLite (Node's built-in `node:sqlite`); every table has
  a `guild_id`. Guild data isolation is guaranteed by tests
- The store layer provides `exportGuildData` / `deleteGuildData`, so admins
  of an installed guild can export and fully delete their server's data
- Before execution, the global kill switch (`FORGE_DISABLED`) and the
  per-guild disabled flag are always checked. Per-Blueprint cooldowns can
  also be applied
- A watchdog detects stalls where READY does not arrive within a set time
  and terminates the process (combine with pm2 restarts)

## 🧪 Tests

```sh
npm test          # unit tests with node:test (via tsx)
npm run typecheck # type check
npm run format    # format with Prettier
```

## 📁 File layout

- `src/index.ts` — entry point (login and handler registration)
- `src/register.ts` — slash command registration
- `src/client.ts` — client creation and event handler registration; also
  re-exports the public API (`buildCommands` / `createClient` /
  `attachHandlers` / `startScheduler` / `ClientDeps`)
- `src/clientShared.ts` — shared client foundation (dependency types,
  customId constants, permission re-checks)
- `src/commandDefinitions.ts` — builds the `/forge` and `/c` command
  definitions
- `src/clientForms.ts` — UI construction for modals, buttons, select menus,
  etc.
- `src/forgeCommands.ts` — `/forge` subcommand handling and pre-save
  previews
- `src/clientInteractions.ts` — routing for modal submits, select menus,
  confirmation buttons, autocomplete, and slash commands
- `src/clientExecution.ts` — execution via `/c`, sending to channels,
  reaction trigger handling, scheduler
- `src/blueprint.ts` / `src/blueprintForm.ts` / `src/blueprintService.ts` —
  Blueprint types, form conversion, creation checks and saving
- `src/automationForm.ts` — automation form conversion
- `src/engine.ts` — Blueprint execution engine
- `src/store.ts` — SQLite store
- `src/draft.ts` — pre-save draft (confirmation session) management
- `src/shareCode.ts` — share code encoding/decoding
- `src/gallery.ts` — template gallery loading
- `src/memory.ts` / `src/autoMemory.ts` — memory validation and
  auto-proposals
- `src/growth.ts` — affinity stage calculation
- `src/schedule.ts` / `src/reactionTrigger.ts` / `src/cooldown.ts` —
  trigger decisions and cooldowns
- `src/plugins.ts` — plugin registry
- `src/render.ts` — template rendering
- `src/permissions.ts` — permission checks
- `src/execLog.ts` — command execution log
- `src/config.ts` — environment variable loading
- `src/watchdog.ts` — READY watchdog
- `test/` — unit tests

## 📋 Specification notes

### Voice rules (summary)

- No first person. No expressing emotions. No greetings
- Short sentences, one fact per message. No emoji
- Embed color is fixed to graphite `#3A3F4A`
- Success states what was made; failure states what is missing, by concrete
  name (e.g. `作成しました: /{name}`,
  `実行できませんでした。権限が不足しています: {permission}`)

## 📚 Related documents

- Design notes: [DESIGN.md](DESIGN.md)
- Changelog: [CHANGELOG.md](CHANGELOG.md)
- Terms of service: [docs/legal/terms.md](docs/legal/terms.md) (Japanese)
- Privacy policy: [docs/legal/privacy.md](docs/legal/privacy.md) (Japanese)
- Contributing: [CONTRIBUTING.en.md](CONTRIBUTING.en.md)
- Security: [SECURITY.en.md](SECURITY.en.md)

## ⚖️ License

MIT ([LICENSE](LICENSE)).

## ⚠️ Notes

- A member-join trigger is not implemented (it would require a privileged
  intent; see [DESIGN.md](DESIGN.md) for the reasoning)
