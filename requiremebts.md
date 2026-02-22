Hi,

This is a side project to build a CLI tool for SocialBu using our public API. 

The idea is simple: manage your SocialBu account entirely from the terminal. No browser needed.

This should be built as a standalone Node.js CLI (TypeScript), published to npm. It uses the existing SocialBu public API - no backend changes needed.

Things to remember:
Clean, intuitive CLI commands (think gh CLI for GitHub)
Well-documented with examples
Uses the public API only (https://socialbu.com/api)
Auth via API key (stored locally in config)
Make it an automated process that can take our OpenAPI spec as input and give us the CLI file/config. 
Commands:
Posts & Publishing:
socialbu post create - create/schedule a post (with media, first comment, story/reel support)
socialbu post list - list posts (filter: scheduled/draft/published/awaiting_approval)
socialbu post get <id> - view post details
socialbu post update <id> - update a post
socialbu post delete <id> - delete post(s)
socialbu post publish <id> - instantly publish a draft/scheduled post
socialbu post calendar - date range calendar view