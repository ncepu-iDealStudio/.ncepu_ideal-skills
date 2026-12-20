---
name: idea-discovery
description: >-
  From a broad research direction, produce a ranked idea list with a literature landscape, a novelty check against papers actually found, and a claim-level experiment plan. Use for 找idea、从零开始找方向、idea discovery, or when the user has a topic but not a method. Does not run experiments and does not require other skills.
---

# Idea Discovery

## Output language

Use the requested output language; otherwise follow the language of the task request, not of quoted or attached sources. Provide both languages only if requested. Keep titles, DOIs, and file paths unchanged.

## Scope of this copy

This skill is the local, self-contained form of upstream `idea-discovery`. Do the phases in this conversation. Do not call `/research-lit`, `/idea-creator`, `/novelty-check`, `/research-review`, `/research-refine-pipeline`, `/render-html`, `/run-experiment`, Codex or other MCP reviewers, Feishu, `run_state.py`, or `idea_discovery_gate.py`. Those pieces are not in this collection.

Do not train models, run pilot code, or install packages. A comparison that was not executed is `NOT RUN`. Never fill in a pilot percentage, a reviewer score, or a paper you did not open.

When `dblp-api`, `openalex`, or `experiment-plan` from this same folder are available, follow them for search method and for the experiment section. If they are not loaded, still finish the report. If search cannot run, say which sources were not searched and do not invent papers.

## Defaults

- Show the literature landscape and wait for the user before generating ideas, unless the user already said to continue without asking.
- Deliver the report in the conversation. Write `idea-stage/IDEA_REPORT.md` only when the user asks for a file.
- One report. Fold the landscape, ideas, novelty check, critique, and plan into it. Follow `../shared-references/output-composition.md` and `../shared-references/output-language.md`.
- Keep at most 8 candidate ideas and recommend at most 1.
- The critique is a same-session adversarial pass. Label it that way. It is not an external review and has no numeric score.

## Phase 0: Brief

Use the user's direction, a pasted brief, or `RESEARCH_BRIEF.md` if they point to it. Ask only for a gap that blocks the landscape: the field, or what they will not work on. If they supply a reference paper, summarize only the pages or text you can read. Do not claim a PDF download that did not happen.

## Phase 1: Landscape

Search recent work with the tools you actually have (web, arXiv, DBLP, OpenAlex, or files the user gave). Record the queries. Report:

- the main sub-directions
- 5–8 papers you found, each with title, year, and a URL or DOI
- limitations that show up more than once
- one gap that is not just a restatement of a paper title
- sources you did not search

Stop and show this landscape. Continue after the user accepts it or says to proceed. If they narrow the scope, search again before generating ideas.

## Phase 2: Ideas

Generate 6–8 concrete ideas inside the accepted gap and the user's constraints. For each idea give:

- a one-sentence hypothesis
- what would be different from the closest paper you found
- why it might fail
- a compute guess, or `unknown` when they did not give a budget

Drop any idea that matches a paper in the landscape. Do not attach pilot results. Present a short ranking and ask which idea to develop, unless the user already named one.

## Phase 3: Novelty

Search again for the selected idea only. The verdict is one of:

- `CLEAR` — no close paper in the material searched; name what you searched
- `CROWDED` — name the closest paper and the overlap
- `UNSEARCHED` — the search did not run

Do not write "novelty confirmed".

## Phase 4: Critique and plan

State the strongest objection and the cheapest comparison that would answer it. Then write a claim-driven plan: one problem anchor, at most two claims, the baselines, the ablations, the metrics, and the run order. Mark budget and data as `unknown` where the user did not specify them. Use `experiment-plan` when that skill is loaded. Do not launch runs and do not write an experiment tracker.

## Phase 5: Report

Use these sections: executive summary, literature landscape, ranked ideas, novelty, critique, experiment plan, and what was not done (no pilot, no external reviewer). Keep eliminated ideas in the report with the reason. If the user asked for a file, that file is the only deliverable; do not also write a landscape file, a review file, or an HTML rendering.
