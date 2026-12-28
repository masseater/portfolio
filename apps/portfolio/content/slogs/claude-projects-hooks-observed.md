---
title: "How hooks behave in Claude Projects (as of 2026-12-28)"
description: "Which hooks run in the coordinator and threads of a Claude Project, what they can read, and when a plugin change reaches them. The note separates what was measured in a test project from what the documentation says."
tags: ["Claude Code", "Claude", "プラグイン"]
published: true
---

A Claude Project runs two kinds of cloud session. The coordinator talks to the owner in the project chat, and threads do the work. This note records how plugin hooks behave in both. "Measured" means that the owner's Claude tried it in a test project on December 28, 2026, with Claude Code 2.1.358 in threads and 2.1.359-ccs in the coordinator[^observed]. "Documented" means that Anthropic's documentation says it. The documentation leaves much of this out, so test a behavior again before you build on it.

## Hooks reach cloud threads through plugins

Documented: a cloud thread does not run the hooks in a repository's `.claude/settings.json`. It loads the plugins that are enabled for the claude.ai account[^projects-docs]. Measured: a private plugin with only hooks and Markdown files reached both the coordinator and the threads, and the Markdown that its SessionStart hook printed entered the conversation.

## The project ID first appears in UserPromptSubmit

All of this was measured.

| Session                            | Hooks that ran                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| New thread                         | SessionStart, UserPromptSubmit, then Stop                                             |
| Coordinator woken after a gap      | SessionStart (`resume`) and UserPromptSubmit at almost the same time, in either order |
| Coordinator woken again soon after | UserPromptSubmit only                                                                 |

At SessionStart in a new thread, the transcript file has 0 lines, and the hook cannot read the project's ID, name or instructions. At the first UserPromptSubmit, the `prompt` field contains the ID, which starts with `chan_`, and the transcript contains the ID, name, description and full instructions. No environment variable holds the ID.

A coordinator's hooks cannot see the transcript file at all. A hook that must work in both kinds of session has to read the ID from `prompt`. The shared folder `/mnt/project-files` can be read and written from SessionStart in both.

## Changed instructions do not reach running threads

Documented: changes to the instructions reach new threads, not threads that are already running[^projects-docs]. The measurement agreed.

Measured: when the owner changes the name, description or instructions on the settings screen, the coordinator wakes with a `settings-changed` event and UserPromptSubmit runs. A new name or description arrives in full. New instructions are cut off partway, with a note to read them again with `get_project_settings`. The old value is not included.

When the coordinator itself changes the instructions with `update_project_settings`, no `settings-changed` event arrives. A hook that tracks changes also has to watch PostToolUse for that tool.

After a compaction, the latest instructions enter the conversation, but they are not there yet when SessionStart (`compact`) runs.

## Hooks can call MCP tools without the model

A hook of type `mcp_tool` calls an MCP tool directly. Documented: hooks of this type are skipped at SessionStart when a session launches or resumes, because the MCP servers are not available yet[^hooks-docs].

Measured in a thread:

- UserPromptSubmit and PostToolUse hooks could call the project's built-in `list_threads` tool. The result entered the conversation from UserPromptSubmit, but not from PostToolUse.
- A hook could call a read-only tool of the owner's custom connector.
- `memory_write` was refused with `not available to a hook in this session`.
- `get_project_settings` and `list_projects` were refused with `only the project's channel session can call this tool`. Only the coordinator can call them.

## Plugin changes arrived through merged pull requests

Measured: claude.ai picked up a merged pull request 3 to 7 seconds after the merge, without a version bump in `plugin.json`. None of three direct pushes to main was picked up, although automatic sync was on. The longest wait was about 13 minutes, and the other two were followed by the next change within about 5 minutes. The first of the three appears to have come in only when the owner pressed "Check for updates" on the plugin screen.

This does not match the documentation for organization marketplaces, which says that the marketplace syncs each time someone pushes to the default branch[^org-sync]. The test used a personal account, and the cause of the difference is unknown.

A thread started after the sync has the new version from the beginning. A running coordinator did not have it after about 10 minutes. It had it when it next woke after a gap of about 30 minutes. What triggers the update is unknown.

Renaming the marketplace repository stops the sync until it is registered again under the new name. The dependencies of synced plugins have problems of their own, which [an earlier note](/slog/synced-plugin-hooks) covers.

## A finished background command wakes an idle thread

Documented: an idle project wakes for a scheduled task, a watched pull request or the end of a usage limit[^projects-docs].

Measured: an idle thread also wakes when a command that it left running in the background ends. A background command waited for a notification from outside, and about 25 minutes later the notification ended it. The thread woke within 5 seconds. A background command can run for at most 2 hours.

Scheduled tasks can also be started from outside through an API, with a limit on tasks that belong to a project. [Another note](/slog/start-project-task-from-outside) covers that.

## Network access depends on the environment

Measured: in the test project, `curl` from Bash to `example.com` and `workers.dev` stopped with 403 in both the coordinator and a thread. In a thread of another project on the same day, `example.com` returned 200 and `workers.dev` returned 301. Each cloud environment has its own network access setting[^projects-docs], so a hook that sends data out can work in one project and fail in another.

## Projects cannot be created by Claude

Measured: neither the coordinator nor a thread has a tool that creates a project. The documentation's list of hook events has none for the creation of a project either[^hooks-docs].

Documented: the first message to another project needs the owner's permission. After "Always allow", the two projects can message each other from then on. A paused project accepts no messages, new threads or scheduled tasks[^projects-docs].

## Not tested yet

- Whether a coordinator's hook can call the tools of a custom connector
- Whether auto mode treats a permission written in the project instructions as the owner's approval. The documentation says that even `CLAUDE.md` might not count[^auto-mode]
- Whether plugin hooks run in Claude Duet

[^observed]: masseater/agent-plugins #886. https://github.com/masseater/agent-plugins/pull/886

[^projects-docs]: Claude Code Docs, Let Claude coordinate ongoing work with Projects. https://code.claude.com/docs/en/claude-projects

[^hooks-docs]: Claude Code Docs, Hooks reference. https://code.claude.com/docs/en/hooks

[^org-sync]: Claude Docs, Sync your organization's plugins from a repository. https://claude.com/docs/plugins/org-sync

[^auto-mode]: Claude Code Docs, Configure auto mode. https://code.claude.com/docs/en/auto-mode-config
