# skills

Skills I've picked up along the way.

A skill is a folder with a `SKILL.md` file: instructions an agent loads when it does a certain kind of work.

| Folder | What's in it |
| --- | --- |
| [research](research) | Working with research papers |
| [human-in-the-loop](human-in-the-loop) | Keeping a person in the loop |
| [marketing](marketing) | Sharing what a company does |
| [workflows](workflows) | Ways of organizing work with an agent |

## Install

In Claude Code, install a folder from the table with one command:

```
/plugin install workflows --marketplace liadber/skills
```

Put `research`, `human-in-the-loop` or `marketing` in place of `workflows` for the others. A skill installed this way has the folder's name in front, for example `/workflows:local-projects`. The command needs Claude Code 2.1.275 or later.

Or copy a skill's folder into your skills folder. For Claude Code that is `.claude/skills/`.
