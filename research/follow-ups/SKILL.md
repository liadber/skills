---
name: research-follow-ups
description: Use when proposing follow-up experiments to a paper. Covers where to look for ideas, the three parts of a proposal, and how to order the proposals.
---

# Research follow-ups

A follow-up proposal has three parts: a question, an experiment, and why it is worth doing. Without the third part it is a wish list.

## Identify the kind of paper first

An idea paper says "here is a principle, and here is why it must work". Ask what else follows from the principle.

An empirical paper says "we tried many combinations, and this one worked best". Every choice made in its experiments is a ready follow-up. The first thing to look for is where the comparison may be unfair.

## Where to look

- What the thing the authors built makes possible that was not possible before.
- For each ablation the paper ran, the complementary experiment it did not run.
- Each open question the paper names, turned into a defined experiment. Say that the idea comes from the paper.
- For each central claim, an experiment that changes one thing and checks whether the claim still holds, including against a stronger baseline.
- When the method works, follow the result to its end: what does it make unnecessary, and what does that free up?
- A problem already met in another field, and a tool from that field.
- Something the paper does after training that could move into the training itself.
- A value the method computes more than once.
- Something the method stores that could be computed again from something smaller.

## Before proposing

- Search for what already exists.
- Order the proposals by cost: first what runs on the models the paper released, with no training, then what needs training.
