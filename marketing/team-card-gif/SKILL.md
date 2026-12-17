---
name: team-card-gif
description: Make the TAG About-page team card video (MP4 and GIF) for one employee, by running a fixed script that gives the same result every time. Use when the user runs /team-card-gif or asks for the team card GIF, the About-page GIF or the quote GIF of an employee.
argument-hint: <employee name>
---

# Team card GIF

Employee: $ARGUMENTS

When no name is given, ask for one. The name is the only input.

This skill makes a short square video of the TAG About page (https://www.tagvs.com/about) for one employee, to post on LinkedIn. `make_gif.js` in this folder does all of the work, and every employee gets exactly the same video. Your job is to run it and hand over the two files.

## What the video shows

1. A short flash of the employee's card up close. It is the first frame, so it becomes the preview picture.
2. The top of the About page, then a fast scroll down to the team.
3. The employee's card in the first column of its row, right under the TAG logo, and a zoom onto it.
4. With a quote: the cursor moves onto the card, the quote shows for about 6.5 seconds, the cursor moves away and the video ends on the face. About 14 seconds.
5. Without a quote: the zoom holds on the card and the video ends. About 7 seconds.

The script decides which of the two cases applies. To put the card in the first column, the script moves it to the start of its own row on the recorded page only. The website is not changed.

## Run it

1. Copy `make_gif.js` and `package.json` from this folder into a new, empty working folder.
2. In that folder run `npm install`.
3. Run `node make_gif.js "<employee name>"`.
4. Give the user both files from the `output` folder: `<name>-team-card.mp4` and `<name>-team-card.gif`. Say that the MP4 is the one to upload to LinkedIn, because LinkedIn shows a GIF in a post as a still picture, and that the GIF is for chat and email.

A run takes about a minute. `node make_gif.js --list` prints every name on the page and whether that person has a quote.

## Keep the result the same

- Run the script as it is. Leave its timings, sizes, zoom and crop alone, and leave the files it writes unedited, also when the user asks for a small change. A change to the video is a change to this skill, and it goes to the person who maintains it.
- When the script cannot run, fix the environment with the steps below. Recording the page another way gives a different video, so stop and report instead.

## When the script stops

The script prints one line that starts with `ERROR:` and says what to do.

| It says | Do this |
| --- | --- |
| Nobody on the page matches | Show the user the names it printed and ask which one they mean. The name has to be on the About page. |
| More than one person matches | Ask the user for the full name. |
| ffmpeg was not found | Run `npm install ffmpeg-static` in the working folder, then run the same command again. |
| No Chrome, Edge or Chromium browser was found | Run `npx -y playwright@1.66.0 install chromium`, then run the same command again. |
| Could not open the page | The place where you run code cannot reach the site. Tell the user that these three hosts have to be allowed: `www.tagvs.com`, `cdn.prod.website-files.com`, `d3e54v103j8qbb.cloudfront.net`. |
| The page layout is not the expected 5-column grid, or the team grid was not found | The website has changed and the script needs an update. Tell the user to pass that on to the person who maintains this skill. |

## Needs

Node.js 18 or later, and network access to the three hosts above. The script uses Chrome or Edge when one is installed, and `ffmpeg` when it is on the PATH.
