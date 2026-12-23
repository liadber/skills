# local-projects

A coordinator, background threads and shared memory for Claude Code, for large, long-running projects. It runs on your own machine, in the terminal or the IDE extension, and the state is kept in plain files on your disk.

## Why

- It runs where you already work, in the terminal or the IDE extension.
- Every thread starts from the project's memory, including threads that run on your own machine.
- The state is plain files that you can open, edit and hand to a teammate.

## How it works

You talk to a coordinator, it hands each piece of work to a background thread, and everything that was decided is kept in files they all share.

It is for you if you use Claude Code and:

- you have several pieces of work going at once, and you are the one carrying news between sessions
- you come back the next day and explain everything again
- the work needs what is on your machine, such as a local database, a device or a private network

The threads are ordinary Claude Code sessions on your computer, so you can open, read and steer any of them.

## Use

Open Claude Code in the folder you work in, in the terminal or in the IDE extension, and run `/local-projects <the first piece of work>`. For example:

```
/local-projects fix the login redirect, and separately write the release notes
```

1. The coordinator checks that your machine has what it needs.
2. For each piece of work that deserves its own conversation, it writes a brief and starts a thread.
3. A thread reports when it is done, when it is stuck, or when it needs a decision from you.
4. Ask "where are we" at any time, also tomorrow, when you resume the conversation.

You can open any thread yourself by running `claude attach <id>` in a terminal. A thread that needs your approval waits for you there, because the coordinator cannot approve for you.

## What you need

- Claude Code 2.1.236 or later, on macOS, Linux or Windows. Check with `claude --version`, and update with `claude update`. On Amazon Bedrock, Google Cloud or Microsoft Foundry you need 2.1.248 or later.
- Auto memory turned on, which is the default.
- The skill relies on background sessions and on messages between sessions. Claude Code still calls its view of background sessions a research preview, so commands may change in later versions.
- A git repository is recommended, on any host. In one, each thread edits in its own worktree. Without one, threads edit the same files in place, and the coordinator tells you so.

The skill installs nothing. Its one script, `watchdog.sh`, needs `bash`.

## Good to know

- Every thread uses your plan like any other session. Three threads at once use it about three times as fast.
- The coordinator picks a model for each thread by the work it does, and tells you which one. Say so if you want another.
- Threads start with the permissions you already set.
- Threads stop when the computer is turned off. Their conversations stay, and so does the project's memory.

## Install

In Claude Code, run:

```
/plugin install workflows --marketplace liadber/skills
```

The skill is then `/workflows:local-projects`.

Or copy this folder into your skills folder. For Claude Code that is `.claude/skills/` in a repository, or `~/.claude/skills/` for all your repositories.

## Where the memory is

In Claude Code's own memory folder for your repository, `~/.claude/projects/<repository>/memory/`, on your computer. Each coordinator has a folder there, named after its session id, with `threads.md`, the list of its threads. Each piece of work has a folder inside it with three files: `brief.md`, what the thread was asked to do, `state.md`, where things stand, and `log.md`, what was decided along the way.

These are plain files on your disk that you can open, edit and delete. The model itself does not run on your computer: as in any Claude Code session, what Claude reads, including these files and your code, is sent to the model.

## Files

| File | What it is |
| --- | --- |
| `SKILL.md` | the instructions the coordinator follows |
| `thread-rules.md` | the rules every thread reads when it starts |
| `watchdog.sh` | wakes the coordinator when a thread is stuck and cannot say so |

---

This is a community project. It is not made, endorsed or supported by Anthropic. Claude and Claude Code are trademarks of Anthropic.
