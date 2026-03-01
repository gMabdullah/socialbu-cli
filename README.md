# SocialBu CLI

Manage your SocialBu account from the terminal. No browser needed.

Built as a standalone Node.js CLI (TypeScript), using the [SocialBu public API](https://socialbu.com/api) only. Auth via API key stored locally.

## Install

```bash
npm install -g socialbu-cli
```

Or run from source (no global install):

```bash
npm install
npm run build
npm run cli -- --help
# Examples:
npm run cli -- login
npm run cli -- login --api-key YOUR_KEY
npm run cli -- post list
```

To have the `socialbu` command available everywhere, install the package globally from the project root:

```bash
npm run build
npm install -g .
# Then you can run: socialbu login
```

## Login

Store your API key (saved to `~/.socialbu/config.json` or `%USERPROFILE%\.socialbu\config.json` on Windows):

```bash
socialbu login
# You'll be prompted for your API key.

# Or pass it directly:
socialbu login --api-key YOUR_API_KEY
```

To clear the stored key:

```bash
socialbu logout
```

You can also set `SOCIALBU_API_KEY` in the environment instead of using `login`.

### Using a different API base URL (e.g. local dev)

To hit `http://localhost:8000/api/v1` instead of SocialBu production:

```bash
# Option 1: config command (saved to config file)
socialbu config --base-url http://localhost:8000/api/v1

# Option 2: environment variable (overrides config)
export SOCIALBU_BASE_URL=http://localhost:8000/api/v1
socialbu post list
```

View current base URL: `socialbu config`

## Commands

### Posts

Output is **tabular and human-friendly by default** (vital info only, no raw JSON). Use `--output json` or `SOCIALBU_OUTPUT=json` when you need machine-readable output.

**Interactive create/update:** For post, accounts, teams, and notifications, create and update commands **prompt for missing options** (e.g. which accounts, publish time, name). Use flags to skip prompts, or `--no-interactive` to fail fast when something is missing.

- **socialbu post list** – Table: ID, publish at, content. Filter with `--type draft` or `--type published`.
- **socialbu post create** – Interactive: choose account(s), publish now or later, optional content. Or use `--accounts`, `--publish-at`, `--content`, or `--data '...'`.
- **socialbu post get &lt;id&gt;** – Vital fields only (id, publish_at, content, draft, accounts).
- **socialbu post update &lt;id&gt;** – Interactive: new content, change publish time (now / later / keep). Or `--content`, `--publish-at`, `--data`.
- **socialbu post delete &lt;id&gt;** – Success message.
- **socialbu post publish &lt;id&gt;** – Publish now; success message.
- **socialbu post calendar** – Calendar view by day.

- **socialbu accounts list** – Table: ID, name, platform, username. **accounts get &lt;id&gt;** – Summary. **accounts update &lt;id&gt;** – Interactive: new name. **accounts connect** – Interactive: platform (and redirect URI if needed). **accounts delete &lt;id&gt;** – Success.

- **socialbu teams list** – Table: ID, name. **teams get &lt;id&gt;** – Summary. **teams create** – Interactive: team name. **teams update &lt;id&gt;** – Interactive: new name. **teams delete &lt;id&gt;** – Success.

- **socialbu notifications list** – Table: ID, title, unread, created. **notifications unread** – Same table. **notifications get &lt;id&gt;** – Summary. **mark-read**, **mark-unread**, **mark-all-read** – Success messages.

Media, content, curation, and insights commands show **tabular output when the API returns a list** (items array); otherwise JSON. API errors are shown as short messages and exit code 1.

### Other resources

The CLI is generated from the SocialBu OpenAPI spec. You also get commands for:

- **socialbu accounts** – List and manage connected social accounts.
- **socialbu teams** – Teams.
- **socialbu media** – Media upload (initiate, status).
- **socialbu content** – Content generation (AI).
- **socialbu curation** – Curation topics and items.
- **socialbu insights** – Posts/accounts/teams metrics and stats.
- **socialbu notifications** – Notifications (list, mark read/unread).

Run `socialbu <command> --help` for options.

## Input: flags first, then prompts

If you omit required or optional options, the CLI will prompt you (e.g. account IDs, publish time, post type). To avoid prompts (e.g. in scripts), pass all options as flags or set:

```bash
socialbu post list --no-interactive   # Fails with clear error if required options missing
CI=1 socialbu post list               # Same when CI=1
```

## Regenerating from OpenAPI (expandable CLI)

When the SocialBu OpenAPI spec grows, regenerate the CLI so new endpoints become new commands:

```bash
npm run generate
```

This reads `openapi.yaml` in the project root and overwrites:

- `src/api/generated/*.ts` – API client helpers per tag.
- `src/commands/generated/*.ts` – Command modules per tag.

Hand-written parts (e.g. `login`/`logout`, `post calendar`, `post publish`) are not overwritten. After regenerating, run `npm run build` and you’re done.

## License

MIT
