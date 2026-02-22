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

## Commands

### Posts

- **socialbu post list** – List posts (scheduled, draft, published, awaiting_approval). Use `--type draft` or `--type published`, etc.
- **socialbu post create** – Create or schedule a post. Use `--accounts 1,2`, `--publish-at "2025-04-14 15:30:00"`, `--content "Hello"`, or answer prompts.
- **socialbu post get &lt;id&gt;** – View post details.
- **socialbu post update &lt;id&gt;** – Update a post.
- **socialbu post delete &lt;id&gt;** – Delete a post.
- **socialbu post publish &lt;id&gt;** – Publish a draft/scheduled post immediately.
- **socialbu post calendar** – Calendar view of posts in a date range (`--from`, `--to`, `--type`).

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
