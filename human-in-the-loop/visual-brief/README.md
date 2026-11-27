# visual-brief

One page that makes a topic easy to take in, with a small illustration for every idea.

An AI knows a lot and tends to pour it out as text. People take things in better when little effort is asked of them. A visual brief puts the topic on one page that a reader can skim, and its illustrations carry the ideas.

<p>
  <img src="../examples/how-gps-works.png" width="380" alt="A visual brief: how GPS finds where you are">
  <img src="../examples/using-visual-brief.png" width="380" alt="A visual brief: how to use visual-brief">
</p>

## Use

Run `/visual-brief <topic>`.

1. The agent writes the words and shows them to you. You edit them.
2. Once you say the words are right, it builds the page and draws a picture for every idea.
3. It renders the page, looks at the result and fixes what it sees.
4. It publishes the page as an artifact that you can save as a PDF.

## Install

Copy this folder into your skills folder. The render script needs Node.js 18 or later and Playwright with a Chromium browser:

```
npm i -D playwright && npx playwright install chromium
```

## Files

| File | What it is |
| --- | --- |
| `SKILL.md` | the instructions the agent follows |
| `template.html` | the page the agent builds from |
| `render.mjs` | renders the page to a PDF and packs the PDF into the page |
