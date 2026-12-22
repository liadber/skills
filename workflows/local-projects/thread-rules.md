# Rules for a thread

- The coordinator is the session whose id is in your brief. Before each report, find the row with that `sessionId` in `claude agents --json --all` and send to the name it currently shows.
- Report with `SendMessage` when the work is done, when you can't continue, and when you need a decision from the user. Keep it to a line or two.
- Your folder is the one your brief is in.
- `state.md`, in your folder: where the work stands now, in a few lines. Rewrite it whenever that changes.
- `log.md`, in your folder: the history. Add what you decide and learn at its end. The coordinator adds lines there as well.
- Before each new kind of step that changes something (a git operation, writing to another directory, a call to an outside service), add a line to `log.md` saying what you are about to do. If a permission prompt stops you, that line is how the user finds out what is waiting.
- When an action needs the user's own approval, stop and say which action and why. The user will come to you.
