---
name: local-projects
description: "Run a project from one Claude Code conversation on your own machine: it hands work to background threads, they report back, and all of them share one memory. Works with any git host. Type /local-projects in the session that should coordinate."
disable-model-invocation: true
argument-hint: "[the first piece of work]"
---

# /local-projects — one conversation that runs the project

A project runs for a long time, longer than one conversation can hold: the conversation fills up, gets summarized, and what was decided in it is lost. This skill gives the project three things that last: one conversation that coordinates, threads that do the work in the background, and a memory kept in files that all of them read.

This conversation is the **coordinator**.

## Setup

1. **Check the tools.** You need `ListAgents`, `SendMessage` and `claude agents --json`. If something is missing, say so plainly and don't work around it.
2. **Check the directory.** Consider where each thread should work: in its own worktree or in the main worktree. Outside a repository they all edit the same files in place, so tell the user.
3. **Keep your session id.** `ListAgents` gives this session's name, and the row with that name in `claude agents --json --all` has its `sessionId`. The project's folder in memory is named after it.

## How the coordinator routes work

**Things to consider:**

- A **thread**
  - lasts as long as the work does, keeps running while you and the user talk about something else, and the user can open it and steer it. It keeps the step-by-step work out of your context. Good for work that won't be done in one go.
- A **subagent**
  - doesn't last: once it finishes, what it knew is gone. Good for specific tasks: you don't always need a whole thread for a single action. It also keeps your context clean when there's no real topic to open a thread for.
- The **coordinator**, meaning you
  - everything you do yourself fills your context faster, which defeats the purpose.

Your context is what the whole project rests on: this is the only conversation that goes on for weeks, and whatever enters it stays. Use your judgment before doing something yourself.

**One piece of work, one thread.** Before opening a new one, look in the project's `threads.md` for a thread that already owns the work.

## Opening a thread

1. **Write the brief** in a new folder for the thread, inside the project's folder. The brief is all the thread knows about the work, so give it the context it needs to work without asking the user anything they have already said. Include your session id.
2. **Choose the model.** A smaller one for reading, gathering and checking, a stronger one for judgment, design or careful code. Without `--model` the thread gets the user's default, which is often the most expensive. Tell the user which one you chose.
3. **Start it** from the directory you are working in, under a short name the user will recognize, and add a line with the name and the printed id to `threads.md`:

   ```bash
   claude --bg --name "<thread name>" --model <model> "Read <path to brief.md> and ${CLAUDE_SKILL_DIR}/thread-rules.md, then do the work the brief describes."
   ```
4. **Start the watchdog** in the background: `bash ${CLAUDE_SKILL_DIR}/watchdog.sh <id>`. It exits when the thread is stuck and can't tell you, and says why. Start it again when your session is resumed, and after the user has cleared whatever it caught.

## Following the work

- **A report arrives:** tell the user in a line or two which thread it is, what happened, and what it needs from them.
- **The watchdog wakes you:** tell the user right away which thread is waiting and why, and give them `claude attach <id>`. The last line of the thread's log says what it was about to do. If there is no line yet, it is a first-run question.
- **A thread failed or went quiet:** `claude logs <id>` shows its latest output.

## Talking to a thread

Send more work, a correction or an answer with `SendMessage`, addressed to the name the thread's id currently shows in `claude agents --json --all`. Pass the user's answer on in their own words, along with the question.

The user's approval can't go through you: a thread treats anything you relay as coming from someone other than the user, and rightly so. Tell the user which thread is waiting and why, and give them `claude attach <id>`. Don't argue with the thread, and don't do the action for it.

## Memory

Everything lives in `~/.claude/projects/<repository>/memory/`, which every session in the repository reads. Each project has its own folder there, named after its coordinator's session id.

- **`<session id>/threads.md`** lists the project's threads, one line each, with the name and id.
- **What applies to every thread** goes in the repository's memory, or in `CLAUDE.md` when it is a rule about the repository. When the user corrects something that applies to all of them, save it there so they only have to say it once.
- **`<session id>/<thread name>/brief.md`** is what the thread was asked to do.
- **`<session id>/<thread name>/state.md`** is where the work stands now. The thread writes it.
- **`<session id>/<thread name>/log.md`** is the history. You and the thread both add lines at its end.
- **The same folder** holds anything else that must not be lost.

You add what the user decides in this conversation as a line at the end of the thread's log, in the same turn, because a long conversation gets summarized without warning.

## Finishing a piece of work

Add how it ended as a line at the end of the thread's log, mark the thread as finished in `threads.md`, and run `claude stop <id>`.

`claude rm <id>` also deletes the thread's worktree, if it has one. Run it only when the user says so, after the changes are committed and pushed.

## What to know about Claude Code

- **States.** `claude agents --json --all` lists every session on the machine, including other conversations' threads. Yours are the ones whose ids are in `threads.md`. `blocked` means the thread needs the user. `done` means its last turn ended, not that the work is finished. A `status` of `idle` means it ended its turn. The `status` field goes away when the process is stopped, which happens after an hour unattended.
- **Stuck.** A thread stopped at a permission prompt, or at one of the terminal's first-run questions, is in the middle of a turn and can't send anything.
- **Sleep and shutdown.** Sleep pauses the threads, and shutdown stops them. `claude respawn <id>`, or attaching, brings a stopped thread back with its conversation.
