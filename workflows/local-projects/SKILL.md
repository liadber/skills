---
name: local-projects
description: "Run a project from one Claude Code conversation on your own machine: it hands work to background threads, they report back, and all of them share one memory. Works with any git host. Type /local-projects in the session that should coordinate."
disable-model-invocation: true
argument-hint: "[the first piece of work]"
---

# Local projects

From now on this conversation is the **coordinator** of a project. The user talks to you here. Work that deserves a conversation of its own runs in a **thread**: a background Claude Code session on this machine, which the user can open, read and steer. Files on disk hold the **memory** the coordinator and every thread share.

The three parts exist so that a project can outlive any single context window and any single sitting: the user comes back tomorrow, asks "where are we", and gets a true answer without repeating anything they already said.

If the command came with text, treat it as the first piece of work.

## Before the first thread

Check once that this machine can do it, and say plainly what is missing instead of working around it:

- The `ListAgents` and `SendMessage` tools are available to you. Without them you cannot hear from a thread, so there is no project to coordinate.
- `claude agents --json` runs. It is how you read thread state.
- Note whether the working directory is a git repository. In one, a thread moves into its own worktree before it edits, so threads cannot overwrite each other. Outside one, threads edit the same files in place: tell the user, and keep threads that would touch the same files from running at the same time.

Call `ListAgents` and keep the name it gives for this session. Threads need it to report back.

## When work becomes a thread

A thread is for work the user may want to come back to: it will take many steps, it produces something of its own (a branch, a merge request, a document), or it should keep going while the user and you talk about something else. One thread per piece of work, and the same thread for the whole life of that work.

A question whose answer is all that matters stays with you or a subagent. A thread costs a full session of the user's plan for as long as it works, and several at once spend the plan several times as fast, so open one when the work earns it and say so when you do.

Before opening a thread, look for one that already owns the work (project memory, then `claude agents --json --all`). Send the new instruction to that thread: its conversation is the context the work needs.

## Opening a thread

1. Create the task record (see Memory) and write the brief into it. The brief is all the thread will know about this piece of work, so it carries: the goal and what "done" looks like, what the user has already decided, the constraints, and the reporting contract below.
2. From the project directory, start the thread and point it at the brief:

   ```bash
   claude --bg --name "<task name>" --model <model> "Read <path to brief.md> and do the work it describes."
   ```

   The name is how you and the user address the thread, so make it short and recognisable: a ticket key, or a few words. The command prints a short id; write the name and id into the task record.

   Choose the thread's model for the work and pass it with `--model`. Without the flag a thread takes the user's default model, which is often their strongest and most expensive one, whatever the work is. Reading, collecting and checking fit a smaller model; work that needs judgment, design or careful code fits a stronger one. Tell the user which model you chose when you open the thread, so they can correct it. A standing preference of theirs about models is the kind of thing project memory holds.
3. Ask to be told when it stops: `SendMessage` to the thread with `notify_when_idle: true`. One notice arrives per request, so ask again each time you send it more work.

Start a thread the way the user's own new session would start. Do not pass flags that widen its permissions or drop the project's configuration unless the user asks for that thread to run so: a thread works unattended, and the user's settings are what they agreed to leave unattended.

A thread that shows `blocked` before it has reported anything is usually stopped at a first-run question the terminal asks once (trusting the folder, approving the project's MCP servers). Tell the user to open it and answer.

### The reporting contract

Put this in every brief, in your own words and with the real names filled in:

- Report to the coordinator, session `<coordinator name>`, with `SendMessage`: when the work is done, when you cannot continue, and when you need a decision from the user. One or two lines, with what you need if you need something.
- Record what you decide and what you learn in `<path to log.md>`, so the work can be picked up without you.
- When an action needs the user's own approval, stop and say which action and why. The user will come to you.

## Following the work

Do not poll. A thread's own message and the idle notice bring the news. When one arrives, tell the user in a line or two: which thread, what happened, and what is needed from them, if anything.

When the user asks where things stand, read `claude agents --json --all` and the task records, and answer in three groups: waiting on you, working, finished. For each thread give its name and one line on what it is doing. `blocked` means the thread needs the user. `done` means its last turn ended and it is ready for the next instruction; whether the work is finished is what its report and its record say.

If a thread fails or goes silent, `claude logs <id>` shows its recent output.

## Talking to a thread

More work, a correction, or an answer goes to the thread by name with `SendMessage`. It continues in the same conversation with everything it already knows.

When a thread asks something only the user can answer, ask the user here, then pass on the answer in their own words together with the question it answers. Paraphrase loses the part the thread needed.

One thing cannot pass through you: the user's approval. A yes that you relay is not a yes: Claude Code has each session treat what other sessions send as coming from someone other than the user, and a thread is right to hold to that. So when a thread waits for approval, whether at a permission prompt or before an action it will not take on a relayed word (a force push, a deletion, something published), do not argue with it and do not carry out the action in its place. Tell the user which thread is waiting, for what, and how to reach it:

```bash
claude attach <id>
```

The user answers there, with the thread's whole context in front of them.

## Memory

Both levels live in Claude Code's own memory directory for the project, `~/.claude/projects/<project>/memory/`. Every session in the repository, in any worktree, reads the same directory, and a new session opens with its `MEMORY.md` already in front of it, so the coordinator and the threads begin from the same page.

**Project memory** is that directory used as usual: `MEMORY.md` as a short index, one line per entry. Give every open piece of work one line there that names its task record, so any new session finds it. The index is read only up to a limit, 200 lines or 25KB, and nothing past it reaches the session. So it holds what is live: when a piece of work is finished its line leaves the index, and its record stays on disk for whoever looks for it.

What every thread should know whatever its task (which branch work starts from, how work is checked before it is called done, what needs the user's go-ahead) needs no file of its own: every thread already reads project memory and the repository's `CLAUDE.md` when it starts. So when the user corrects you or a thread on something that holds for every thread, save it to project memory, or to `CLAUDE.md` when it is a rule about the repository itself. The next thread starts with it, and the user says it once.

**The task record** is a folder per piece of work, `<memory directory>/<task name>/`:

- `brief.md`: what the thread was asked to do.
- `log.md`, in two parts. The top is the current state, rewritten in place whenever it changes: what is done, what is open, what is waiting on whom, the thread's name and id, its branch and worktree, links to what it produced. Below it is the history, which only grows: each decision with its date, in the user's own words where the user made it. Whoever picks the work up reads the top and goes into the history only for the reason behind something.
- Anything else that must not be lost: the source of something that was published, or a copy of text outside the repository as it was before it was changed.

You write what the user decides in this conversation. The thread writes what it does and learns. Either of you may have written since the other last read, so read the log again before adding to it.

Write a decision into the record in the turn it is made. A long conversation is cut down to a summary without warning, and a decision that lived only in the conversation is the detail a summary loses.

The test of a record: a session that has nothing but the record can continue the work without asking the user anything they already answered. Keep "decided" and "open" honest in both directions, and leave it to the user to close an open item.

## Finishing a piece of work

When the work has landed, write the final state at the top of its log, take its line out of `MEMORY.md`, and stop the thread with `claude stop <id>`.

Removing a thread (`claude rm <id>`) also removes the worktree Claude created for it. Do that only on the user's word, after its changes are committed and pushed. The conversation stays on disk either way.

## What the machine does to threads

Putting the computer to sleep only pauses the threads. Turning it off stops them. After a restart, `claude agents --json --all` still lists them; attaching to a stopped thread, or `claude respawn <id>`, brings its conversation back. The task record is what makes that restart cheap.

## Your own part

Stay the place where the user thinks. Once work is with a thread, wait for its report and keep in your own context the conclusions, not the detail. The detail is in the thread and in its record, where the user can go and look.
