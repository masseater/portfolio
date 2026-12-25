# Portfolio

Follow `mstyle`, a skill in the `mstyle` plugin of [masseater/agent-plugins](github:masseater/agent-plugins) that says which skills to load in each situation. The project settings of Claude Code enable that plugin and `mstyle-principles`, and `vp install` puts the other skills in `.agents/skills/`.

Each workspace has its own AGENTS.md describing it and the rules that apply only there. Read it before changing that workspace.

This repository holds the personal site of masseater at masseater.dev, with its blog, Slog, projects and the 3D base that serves as its home page, and the three small sites that share the domain, Nikogori, Holons and Tools.

## Tech stack

The base stack is TypeScript 7, Effect, Plover, Alchemy, Cloudflare and Vite+.

## Commands

- `vp run verify` runs every check in this repository except the tests. The pre-push hook and the stop hook run it.
- `vp run ci` runs verify and every test. The `verify` workflow runs it on each push to main; tests do not run before a push.
- To run one test, run `vp test run <file>` in that package's directory.
- After a change, run `vp test run --since-last-run` at the repository root to run only the tests the change affects.

## Rules

- Build every check of the repository into msch. Do not create checks anywhere else.
- Do not write the owner's email address in this repository.
- The `verify` workflow deploys the four sites on each push to main, after verify passes. The stack of the personal site is `masseater-dev-portfolio`. It took over the Worker and the database of the stack `masseater-dev`, which stays in [masseater/masseater.dev](github:masseater/masseater.dev) with the Cloudflare parts of the whole account and the visitor salt, so keep their names and never rotate the salt.
- Sloppedia and the Markdown compiler of the articles are published to npm from [masseater/masseater.dev](github:masseater/masseater.dev). Read them from npm like every other package.
