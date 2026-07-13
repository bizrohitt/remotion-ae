---
name: ui_ux_design
description: Provides guidelines and code snippets for designing modern, premium UI/UX using HTML, CSS, and JavaScript. Includes color palette, typography, glassmorphism, dark mode, micro‑animations, and component patterns.
---
# UI/UX Design Skill

## Overview
This skill assists in creating visually stunning, premium web interfaces. It offers:
- Design system tokens (colors, fonts, spacing)
- Component templates (navbar, card, modal, button)
- CSS utilities for glassmorphism, gradients, dark mode
- JavaScript helpers for interactive animations (hover, scroll, transitions)
- Guidance on accessibility and responsiveness.

## Usage
Invoke the skill in a prompt to request:
- A complete HTML/CSS scaffold for a page.
- Specific component code (e.g., "Create a glassmorphic card").
- Design token suggestions (e.g., "Suggest a harmonious dark theme palette").
- Micro‑animation snippets (e.g., "Add a fade‑in on scroll").

## Example Prompt
```
Design a responsive hero section with a gradient background, glass‑styled call‑to‑action button, and smooth fade‑in animation on scroll.
```

The skill will return the necessary HTML, CSS, and optional JS.

## Implementation Details
- Uses Google Fonts `Inter` and `Outfit`.
- Color palette generated with HSL values.
- CSS uses `backdrop-filter: blur(10px)` for glass effect.
- Animations use `@keyframes` and the `IntersectionObserver` API.
