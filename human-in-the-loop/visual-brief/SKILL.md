---
name: visual-brief
description: Turn a topic into a visual brief - one page that makes it easy to take in, with a small illustration for every idea, published as an artifact that can be saved as a PDF. Use when the user runs /visual-brief or asks for a visual brief of something.
argument-hint: <topic>
---

# Visual brief

Topic: $ARGUMENTS

When no topic is given, ask for one.

A visual brief is one page that makes a topic easy to take in. An AI knows a lot and tends to pour it out as text, and people take things in better when little effort is asked of them. The reader skims this page before reading any of it. So the page reaches the eye first, and its illustrations carry the ideas.

## Words first

Write the brief as plain text in the conversation and show it to the user. They edit it. Keep every word they change exactly. Build the page once they say the words are right: an illustration is made for one idea, and settled words mean each one is drawn once.

Check every name, number, command and quotation against where it came from. A quotation keeps its own language and its exact words. A brief gets passed around, and so does anything wrong in it.

## The page

Build the page from `template.html`, in the folder of this skill. It reads as one flowing column that a single screenshot holds. Lines and frames part it, so the eye sees where one thing ends and the next begins. Use the parts the topic needs, each as many times as it needs:

- The title, and under it the sentence the reader should leave with.
- An opening paragraph: the situation the reader is in.
- Ideas. Each idea has a heading that states it, its sentences, and its illustration set into the text.
- A label with a line over a group of ideas, when the brief has many ideas.
- Two ideas that pull against each other, side by side, in one frame.
- A framed note for one thing worth setting apart: a term, a number, a warning.
- The line the whole brief turns on, set apart.
- Steps, when the topic leads to action, with the command to run.
- Sources, each with a short name and its address written out in full. A saved page keeps the text of an address.

Write in the language the user writes in. For a right-to-left language set `dir="rtl"` on the `main` element. Code, commands and quotations stay as they are in their source.

## Illustrations

Every idea gets one small illustration, and it is a picture of that idea. Draw the thing itself: the object, the scene, the moment where the idea happens. A key for access. A letter leaving its envelope for a message. A queue of people for waiting. A reader sees a picture before reading anything, so the picture tells the idea first.

A good illustration belongs to its own idea. Imagine it beside another idea of the brief: it should look out of place there. When it would sit there just as well, draw it again from what is particular to this idea.

Draw freely, in inline SVG, at the size the picture needs. Take the colors from the page (`var(--text)`, `var(--main)`, `var(--warm)` and their soft versions), so the picture follows the light and the dark theme. Let the picture speak; give a thing a word only when it needs a name. The pictures in the template show the size and the hand. Replace each one with a picture of its idea.

## Render, look, publish

1. Copy `template.html` to a working file named after the topic, such as `how-gps-works.html`, and build the page there.
2. Render it: `node <skill-folder>/render.mjs <page.html>`. It writes `<name>.png` for you to look at, `<name>.pdf`, and `<name>.artifact.html`, which is the page with the PDF packed inside for its save button.
3. Open the PNG and look at it as the reader will. Do the title and the pictures tell the story? Does each picture say its idea? Does all the text sit whole and clear? Change the page for what you see, and render again.
4. Publish `<name>.artifact.html` as an artifact, by its path, and declare the `downloads` capability so the save button works. Where artifacts are unavailable, the PDF is the result.
5. Tell the user what you looked at and what you changed after looking.

The render script needs Node.js 18 or later and Playwright with a Chromium browser: `npm i -D playwright && npx playwright install chromium`.
