---
name: general_purpose
description: A catch‑all skill providing best‑practice snippets, project‑setup templates, and utility guidelines for various development tasks beyond UI/UX (e.g., project scaffolding, API integration, testing, performance tuning).
---
# General Purpose Development Skill

## Goal
Offer quick, high‑quality code snippets and recommendations for common development needs that are **not** UI‑focused. This includes:
- Project initialization (Node, React, Vite, Next.js)
- API client boilerplate (fetch, Axios)
- Testing templates (Jest, React Testing Library)
- Performance optimizations (code‑splitting, lazy loading)
- CI/CD snippets (GitHub Actions, Azure Pipelines)
- Security hardening tips (CSP, input sanitisation)
- Documentation skeletons (README, CONTRIBUTING)

## How to Use
When you need a ready‑made template, ask the skill with a clear brief, e.g.:
```
Create a GitHub Actions workflow that runs lint, tests, and builds a Next.js app on pull‑request.
```
The skill will return a ready‑to‑copy YAML file plus brief explanations.

## Example Prompts & Outputs
### 1. Project Scaffold (Vite + React + TypeScript)
```
Generate the minimal file structure and package.json scripts for a Vite React TypeScript starter.
```
**Output** – `package.json`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`.

### 2. API Helper (Axios with TypeScript types)
```
Provide an Axios instance with a base URL and a typed function for GET `/users/:id`.
```
**Output** – `api.ts` containing the configured instance and `fetchUser` function.

### 3. Jest Test Template
```
Write a Jest test for a React component `Button` that checks it renders with the given label.
```
**Output** – `Button.test.tsx` with `@testing-library/react` usage.

## Design Principles
- **Consistency** – Follow industry‑standard conventions (Airbnb JS, Google TS).
- **Simplicity** – Minimal boilerplate, easy to extend.
- **Documentation** – Inline comments explain intent and usage.
- **Extensibility** – Templates are modular; you can drop‑in additional configs.

## Extending the Skill
Add new sections by editing this file; the agent will automatically incorporate them into future responses.
