---
name: feature_planning
description: Provides a structured framework for turning brainstormed ideas into actionable feature specifications, including user stories, acceptance criteria, scope definition, and implementation hints.
---
# Feature Planning Skill

## Goal
Transform raw feature ideas (as produced by **feature_brainstorming**) into concrete, implementable specifications that the development team can act on.

## Workflow
1. **Select Top Ideas** – Feed the JSON output from `feature_brainstorming` (typically the top‑ranked ideas).
2. **Define User Stories** – For each idea, generate one or more *As a … I want … so that …* stories.
3. **Acceptance Criteria** – Provide clear, testable criteria using the **Gherkin** format.
4. **Scope & Estimation** – Break the story into tasks, suggest rough story points or time estimates, and flag dependencies.
5. **Design Hints** – Suggest UI/UX patterns (reference the `ui_ux_design` skill) and architectural considerations.
6. **Risks & Mitigations** – List potential technical or product risks and propose mitigations.

## Prompt Template
```text
Plan the feature "<Feature Title>" using the following JSON of ideas:
{ ...brainstorm JSON... }
```
The skill will output a structured plan.

## Output Structure (JSON)
```json
{
  "feature": "<title>",
  "userStories": [
    {
      "story": "As a <role> I want <action> so that <benefit>",
      "acceptanceCriteria": [
        "Given <context> when <event> then <outcome>"
      ]
    }
  ],
  "tasks": [
    {"description": "...", "estimate": "2 sp"}
  ],
  "designGuidelines": "... (reference ui_ux_design) ...",
  "risks": [
    {"risk": "...", "mitigation": "..."}
  ]
}
```

## Example
**Input** – Idea: *"Add a timeline zoom control with mouse‑wheel for finer trimming"*.
**Output** –
```json
{
  "feature": "Timeline Zoom Control",
  "userStories": [
    {
      "story": "As an editor I want to zoom the timeline with the mouse wheel so that I can make precise cuts.",
      "acceptanceCriteria": [
        "Given the timeline is displayed, when the user scrolls the mouse wheel while holding Ctrl, then the timeline zooms in/out smoothly.",
        "Zoom levels are limited between 0.5x and 4x.",
        "The current zoom level persists across sessions."
      ]
    }
  ],
  "tasks": [
    {"description": "Implement wheel event listener with debounce", "estimate": "3 sp"},
    {"description": "Add UI slider for manual zoom", "estimate": "2 sp"},
    {"description": "Persist zoom level to local storage", "estimate": "1 sp"}
  ],
  "designGuidelines": "Use glass‑styled slider from ui_ux_design.skill.md; ensure contrast meets WCAG AA.",
  "risks": [
    {"risk": "Conflicts with existing scroll handling", "mitigation": "Disable default scrolling when Ctrl is held."}
  ]
}
```

## Tips for the Agent
- Validate that the input JSON contains the required fields (`title`, `description`, `scores`).
- Prioritise ideas with the highest total score.
- When the user asks for a *roadmap*, aggregate multiple feature plans into a chronological list.
- Encourage the user to review the generated acceptance criteria before moving to implementation.

---
**Remember:** After planning, hand the resulting specifications to the appropriate development or documentation workflow (e.g., create a GitHub issue or add to the project backlog).
