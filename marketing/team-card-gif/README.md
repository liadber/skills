# team-card-gif

A short video of one employee's card on the [TAG About page](https://www.tagvs.com/about), ready to post on LinkedIn. Every employee gets exactly the same video: the only input is the name.

## What you get

The page scrolls fast to the team, the employee's card sits in the first column under the TAG logo, and the picture zooms onto it.

| The employee | The video |
| --- | --- |
| has a quote on their card | the cursor moves onto the card, the quote shows for about 6.5 seconds, and the video ends on the face. About 14 seconds |
| has no quote | the zoom holds on the card. About 7 seconds |

The first frame is the card up close, so that is the preview picture. You get two files: an MP4 for LinkedIn, and a GIF for chat and email. LinkedIn shows a GIF in a post as a still picture, so upload the MP4 there.

## Use

Run `/team-card-gif <employee name>`, with the name as it appears on the About page. For example:

```
/team-card-gif Liad Bercovitch
```

You can also ask in your own words: "make the team card GIF for Liad Bercovitch".

## Install

Copy this folder into your skills folder. For Claude Code that is `.claude/skills/`. In the Claude app, zip the folder and upload it under Settings, Capabilities, Skills.

The place where Claude runs code needs:

- Node.js 18 or later
- access to `www.tagvs.com`, `cdn.prod.website-files.com` and `d3e54v103j8qbb.cloudfront.net`
- Chrome or Edge, and ffmpeg. When one is missing, the skill tells Claude how to add it.

## Why the result is always the same

Claude does not record anything by hand. It runs `make_gif.js`, which holds every timing, size and position. The script draws the video frame by frame instead of filming the screen, so a slow computer gives the same frames as a fast one. It loads only the website and its own files, so cookie banners and chat widgets never show up.

To put the card in the first column, the script moves it to the start of its own row on the recorded page. The website itself is not touched.

When the website's design changes, the script stops and says so. It does not guess.

## Files

| File | What it is |
| --- | --- |
| `SKILL.md` | the instructions the agent follows |
| `make_gif.js` | the fixed script that makes the video |
| `package.json` | the one package the script needs |
