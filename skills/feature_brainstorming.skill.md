---
name: feature_brainstorming
description: Assists the AI in generating, evaluating, and prioritizing ideas for new features, providing structured brainstorming prompts, criteria checklists, and idea taxonomy.
---
# Feature Brainstorming Skill

## Purpose
Equip the agent with a systematic approach to **ideate** new product features. It supplies:
- Prompt templates to spark creative thinking.
- Evaluation criteria (impact, effort, risk, novelty).
- A simple scoring matrix to rank ideas.
- Guidance on documenting ideas for later planning.

## When to Use
Invoke this skill whenever you need to:
- Expand a product roadmap.
- Explore user‑requested enhancements.
- Conduct a quick “what‑if” session with the AI.
- Generate a list of plausible features before committing to a plan.

## Prompt Templates
```text
Brainstorm 5 feature ideas for a video‑editing web app that improve user workflow while keeping the UI premium and lightweight.
```
```text
Give me three novel interaction patterns for a timeline component that could replace the current drag‑to‑trim UI.
```
```text
List possible integrations with third‑party services that would add value to a collaborative video‑review platform.
```

## Evaluation Criteria
| Criterion | Description |
|-----------|-------------|
| **User Impact** | How many users benefit and how significant is the improvement? |
| **Technical Effort** | Rough estimate of development time (low/medium/high). |
| **Business Value** | Revenue or retention potential. |
| **Innovation** | Novelty compared to competitors. |
| **Risk / Compatibility** | Potential regressions or platform constraints. |

## Scoring Matrix
For each idea, rate 1‑5 for each criterion and compute a total score.
```
Total = Σ (Impact * 2) + (Value * 2) + Innovation - Effort - Risk
```
Higher scores indicate higher priority.

## Output Structure
When the skill is called, return JSON‑compatible data:
```json
{
  "ideas": [
    {"title": "..., "description": "...", "scores": {"impact":3,"effort":2,"value":4,"innovation":5,"risk":1}, "total": 20},
    ...
  ]
}
```
Include a short narrative summary and a ranked list.

## Example Use‑Case
```
Brainstorm 4 ways to make the "Export" dialog faster while keeping the premium feel.
```
*The skill replies with four ideas, scores them, and suggests the top‑ranked one for further planning.*

---
**Tip:** After brainstorming, hand the top ideas to the **feature_planning** skill for detailed specifications.
