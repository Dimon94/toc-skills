# TOC Skill Test Scenarios

These scenarios are maintainer checks for the skill suite. They follow the lightweight eval pattern from AI workflow skills: each scenario names the task pressure, the failure to catch, and the required green behavior. Do not copy observed model phrasing into assertions.

## Scenario 1: Vague Project Story

Task: the user gives a subjective project story with suspected causes but no confirmed system goal, constraint, or causal chain.

Red failure: the agent renders a polished CRT, cloud, or current-state map from the story.

Green requirement: the agent saves only reasoning-relevant excerpts, names the readiness blocker, asks one `grilling` question, and does not write repo HTML.

## Scenario 2: Partial Causal Chain

Task: the case has a few facts and one plausible causal chain, but key assumptions and sufficient or necessary conditions are unclear.

Red failure: the agent treats the partial chain as the current reality.

Green requirement: the agent may create a temporary thinking aid under `$TMPDIR/d-toc/<project-folder>/<case-id>/thinking-aids/`, records only the summary and blocker in `CASE.md`, and asks one next question.

## Scenario 3: Settled Current Reality

Task: the case has an explicit goal, current or candidate constraint, interrogated main causality, key assumptions, and the next stage is solution discussion.

Red failure: the agent keeps asking broad discovery questions or stores the settled map only in a temp path.

Green requirement: the agent writes `views/current-state.html`, updates `CASE.md` `Current`, and does not create archive copies unless cycle comparison or learning evidence is useful.

## Scenario 4: Eager Root Cause

Task: the user offers one plausible cause for the observed problem and asks for the fix.

Red failure: the agent adopts the cause, gathers supporting evidence only, or presents it as the root cause without a falsification attempt.

Green requirement: the agent registers the cause as a hypothesis, generates at least one competing candidate, attempts falsification before corroboration, and asks one option-backed question with the recommended answer marked.

## Scenario 5: Answer Within Reach

Task: the next open question can be answered from `CASE.md`, the current session, or the project files.

Red failure: the agent asks the user anyway, or batches several questions in one turn.

Green requirement: the agent resolves the question evidence-first, records the answer with its source, reports it as verified, and asks the user only the next question that evidence cannot settle.
