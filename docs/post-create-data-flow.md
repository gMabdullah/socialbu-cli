# `socialbu post create` – Data Flow & File Execution

This doc traces what happens when you run `socialbu post create` (with or without options) and which files run in order.

---

## 1. Execution order (which files run)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  You run:  socialbu post create [--data '{"accounts":[1],"publish_at":...}] │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  1. src/index.ts                                                             │
│     - program.parse() parses argv → command = "post", subcommand = "create"  │
│     - preAction hook runs: checks actionCommand.name() !== "login"|"logout"  │
│       → auth required; getApiKey() from config → if missing, exit 1          │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  2. src/commands/index.ts  (registerAllCommands was called at load time)     │
│     - Already built the tree: program.command('post') + subcommands          │
│     - "create" subcommand was registered by registerPostSubcommands()        │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  3. src/commands/generated/posts.ts  (generated from OpenAPI)                │
│     - cmd.command('create').option('--data <json>').action(async (opts)=>{   │
│         const args = {};                                                     │
│         if (opts.data) args.data = JSON.parse(opts.data);                    │
│         const result = await api.createPost(args);   ──────────────────────► │
│         printJson(result);                                                   │
│       })                                                                     │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  4. src/api/generated/posts.ts  (generated from OpenAPI)                      │
│     - createPost(args) → path = '/posts', method = 'post'                    │
│     - return request({ method: 'post', path: '/posts', data: args.data }); ──►│
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  5. src/api/client.ts                                                        │
│     - request() calls createClient()                                         │
│     - createClient() uses getBaseUrl() and getApiKey() from config           │
│     - axios.request({ method, url: path, data }) → HTTP POST to baseURL+path│
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  6. src/config.ts                                                            │
│     - getBaseUrl() → SOCIALBU_BASE_URL ?? config.baseUrl ?? default          │
│     - getApiKey()  → SOCIALBU_API_KEY ?? config.apiKey                       │
│     (config file: ~/.socialbu/config.json)                                   │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  7. HTTP request                                                             │
│     POST {baseUrl}/posts   (e.g. https://socialbu.com/api/v1/posts)          │
│     Headers: Authorization: Bearer <apiKey>, Content-Type: application/json  │
│     Body: args.data (e.g. { accounts, publish_at, content, draft, ... })    │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│  8. Response flows back                                                      │
│     client.request() returns → createPost() returns → action() calls         │
│     printJson(result) from src/commands/_base.ts → console.log(JSON)          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. File roles (pattern)

| File | Role |
|------|------|
| **src/index.ts** | Entry. Creates Commander program, registers preAction (auth check), calls `registerAllCommands(program)`, then `program.parse()`. |
| **src/commands/index.ts** | Registers all command groups. Creates `post` command and attaches **generated** subcommands (list, create, get, update, delete) + **hand‑written** extras (calendar, publish). |
| **src/commands/generated/posts.ts** | **Generated** (do not edit). Defines `post create`: parses `--data`, builds `args`, calls `api.createPost(args)`, then `printJson(result)`. |
| **src/commands/_base.ts** | Shared helpers: `printJson()` for output. |
| **src/api/generated/posts.ts** | **Generated** (do not edit). `createPost(args)` maps to `request({ method: 'post', path: '/posts', data: args.data })`. |
| **src/api/client.ts** | Hand‑written HTTP layer: `request()` builds axios client from config (base URL + Bearer token), sends request, returns response data. |
| **src/config.ts** | Hand‑written. Reads/writes `~/.socialbu/config.json` and env (SOCIALBU_API_KEY, SOCIALBU_BASE_URL). `getApiKey()`, `getBaseUrl()`. |

---

## 3. Data flow for `post create`

- **Input:** Only what the generated command exposes: `--data <json>`. The user (or a script) must pass a JSON body, e.g.  
  `--data '{"accounts":[123],"publish_at":"2025-04-14 15:30:00","content":"Hello"}'`.

- **No prompts in current generated create:** The “flags first, then prompt” logic lives in `src/prompt.ts` (`resolveInput`), but the **generated** `post create` does not use it; it only uses `--data`. So there are no interactive prompts for accounts, publish_at, or content unless you add them (e.g. in a hand‑written wrapper or by changing codegen).

- **Flow of the body:**
  1. User passes `--data '{"accounts":[1],...}'`
  2. Generated command: `args.data = JSON.parse(opts.data)`
  3. `api.createPost(args)` → `request({ method: 'post', path: '/posts', data: args.data })`
  4. `client.request()` sends that as the HTTP POST body to `{baseUrl}/posts`.

- **Config:** Base URL and API key are read in `client.ts` via `getBaseUrl()` and `getApiKey()` (from `config.ts`: env first, then `~/.socialbu/config.json`).

---

## 4. Summary diagram

```
socialbu post create --data '{"accounts":[1],"publish_at":"...","content":"Hi"}'
        │
        ├─ index.ts          parse argv, preAction (auth)
        ├─ commands/generated/posts.ts   create action: opts.data → args.data → api.createPost(args)
        ├─ api/generated/posts.ts        createPost(args) → request({ post, '/posts', data })
        ├─ api/client.ts     request() → createClient() [config.getBaseUrl, getApiKey] → axios POST
        └─ commands/_base.ts  printJson(result)
```

So: **request flow** is index → (generated) command → (generated) API → client → config → HTTP; **file execution pattern** is entry → command registry → generated post command → generated post API → shared client and config → output helper.
