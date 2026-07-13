# AI Flow

How a user prompt becomes a structured `SceneJSON` via the AI adapter layer.

---

## 1. Overview

```
User prompt ("Create a kinetic typography intro for my YouTube channel")
  │
  ▼
promptBuilder  →  assembles: master_prompt + relevant skills + user prompt
  │
  ▼
AI Provider (Groq default / Ollama / OpenRouter)
  │  POST /api/generate  (or localhost:11434/api/chat for Ollama)
  │  system: master_prompt + skill instructions
  │  user: "Create a kinetic typography intro..."
  │  response_format: json_object
  │
  ▼
Raw JSON string from model
  │
  ▼
jsonValidator  →  Zod parse against SceneJSON schema
  │  ✅ pass → return SceneJSON
  │  ❌ fail → retry once with error fed back to model
  │
  ▼
SceneJSON (typed, validated)
```

**Key rule: the AI emits data, never code.** The model outputs a JSON
object conforming to the SceneJSON schema. Templates in `modules/templates`
compile that data into Motion Canvas scene files.

---

## 2. Provider adapter pattern

```ts
// modules/ai/types.ts

interface AIProvider {
  name: string;
  generateScene(prompt: string, skills: SkillId[]): Promise<SceneJSON>;
  healthCheck(): Promise<{ ok: boolean; detail: string }>;
}

type SkillId =
  | 'animation'
  | 'subtitles'
  | 'motioncanvas'
  | 'rendering'
  | 'prompt_engineering';
```

### Provider selection

Controlled by `useSettingsStore` (persisted to localStorage).
- `AI_PROVIDER` env var sets the default (`groq`).
- Users can switch in the Settings panel (M4 UI).

### aiService facade

```ts
// modules/ai/aiService.ts

export async function generateScene(
  prompt: string,
  skills: SkillId[],
): Promise<SceneJSON> {
  const store = useSettingsStore.getState();
  const provider = createProvider(store.provider, store);
  const systemPrompt = promptBuilder.build(skills);
  const raw = await provider.generateScene(prompt, skills);
  return jsonValidator.validateOrRetry(raw, provider, prompt, skills);
}
```

---

## 3. Provider details

### Groq (default)

- **Endpoint:** `https://api.groq.com/openai/v1/chat/completions`
- **Auth:** `Authorization: Bearer <GROQ_API_KEY>`
- **Model:** `qwen-2.5-coder-32b-instruct` (or `qwen-2.5-coder-7b` fallback)
- **JSON mode:** `response_format: { type: 'json_object' }`
- **License:** Model weights are Apache-2.0. Groq hosting is free tier.
- **Rate limits:** ~30 RPM on free tier. Adequate for single-user local app.
- **Latency:** ~1-3s for a structured JSON response (fast inference).

### Ollama (local fallback)

- **Endpoint:** `http://localhost:11434/api/chat`
- **Auth:** none (local)
- **Model:** `qwen2.5-coder:7b` (pull via `ollama pull qwen2.5-coder:7b`)
- **JSON mode:** `format: 'json'` in request body
- **License:** Model weights Apache-2.0, Ollama runtime MIT.
- **Requirements:** ~6-8 GB RAM for 7B model. GPU recommended.
- **Latency:** ~5-30s depending on hardware.

### OpenRouter (alternative)

- **Endpoint:** `https://openrouter.ai/api/v1/chat/completions`
- **Auth:** `Authorization: Bearer <OPENROUTER_API_KEY>`
- **Model:** `qwen/qwen-2.5-coder-32b-instruct` (or others)
- **JSON mode:** Same as Groq (OpenAI-compatible).
- **License:** Hosts open-weight models. Free tier has limits.

---

## 4. Prompt assembly (promptBuilder)

The system prompt is assembled from three layers:

```
┌─────────────────────────────────────┐
│  master_prompt.md                   │  ← global rules & constraints
│  (always included)                   │
├─────────────────────────────────────┤
│  skill files (selected)             │  ← domain-specific instructions
│  animation.skill.md                  │
│  subtitles.skill.md                  │
│  motioncanvas.skill.md              │
├─────────────────────────────────────┤
│  scene_schema.md (reference)        │  ← the JSON schema the AI must emit
│  (always included as "output spec") │
└─────────────────────────────────────┘
```

### Skill selection logic

Skills are selected based on the user's prompt + the chosen templates:

| Detected intent | Skills loaded |
|-----------------|---------------|
| Any prompt | `prompt_engineering` (always) |
| "subtitle", "caption", "karaoke" | `subtitles` |
| "animation", "motion", "effect" | `animation` |
| (auto — the scene goes to MC) | `motioncanvas` |
| "render", "export", "video" | `rendering` |

All skills are loaded by default for simplicity; selective loading is an
optimization for later.

---

## 5. JSON validation & retry

**File:** `modules/ai/jsonValidator.ts`

```ts
export async function validateOrRetry(
  raw: string,
  provider: AIProvider,
  prompt: string,
  skills: SkillId[],
): Promise<SceneJSON> {
  // 1. Try Zod parse
  const result = SceneJSONSchema.safeParse(JSON.parse(raw));
  if (result.success) return result.data;

  // 2. On failure, retry once with the error as feedback
  const errorFeedback = formatZodErrors(result.error);
  const corrected = await provider.generateScene(
    `${prompt}\n\n[Your previous output had schema errors. Fix them:]\n${errorFeedback}`,
    skills,
  );
  const retry = SceneJSONSchema.safeParse(JSON.parse(corrected));
  if (retry.success) return retry.data;

  // 3. On second failure, throw with details
  throw new GenerationError('AI output failed schema validation after retry', {
    firstError: errorFeedback,
    raw,
  });
}
```

This catches:
- Malformed JSON (parse error → caught before Zod).
- Missing required fields (Zod reports which fields).
- Wrong types (Zod coerces where possible, rejects otherwise).
- Out-of-range values (e.g. negative durationFrames).

---

## 6. SceneJSON output format

The AI must emit this exact JSON structure. Documented in full in
`/prompts/scene_schema.md` and typed in `modules/scene/schema.ts`.

Minimal example:

```json
{
  "meta": {
    "title": "YouTube Intro",
    "fps": 30,
    "width": 1920,
    "height": 1080,
    "durationFrames": 150,
    "background": "#000000"
  },
  "scenes": [
    {
      "id": "scene-1",
      "durationFrames": 150,
      "background": "#1a1a2e",
      "elements": [
        {
          "type": "text",
          "props": {
            "text": "Hello World",
            "x": 0,
            "y": 0,
            "fontSize": 80,
            "fill": "#ffffff"
          },
          "animations": [
            {
              "type": "fade",
              "startFrame": 0,
              "durationFrames": 30,
              "easing": "easeOut",
              "params": {}
            },
            {
              "type": "zoom",
              "startFrame": 0,
              "durationFrames": 60,
              "easing": "easeInOut",
              "params": { "fromScale": 0.5, "toScale": 1.0 }
            }
          ]
        }
      ]
    }
  ],
  "templateHints": ["fade", "zoom"]
}
```

---

## 7. Error handling

| Error | Source | Action |
|-------|--------|--------|
| Provider unreachable | healthCheck | Return 503 with provider name + detail |
| API key missing | provider init | Return 400 with which key is needed |
| Rate limited | HTTP 429 | Return 429 with retry-after hint |
| Model returns non-JSON | response parse | Retry once with explicit "output JSON only" nudge |
| Schema validation fail | jsonValidator | Retry once with Zod errors; then throw 422 |
| Timeout (>60s) | provider call | Cancel, return 504 |

---

## 8. Future: model upgrades

The adapter pattern makes it trivial to swap or add models:
- Add a new file in `modules/ai/providers/` implementing `AIProvider`.
- Register it in `aiService.ts`.
- Add env vars in `.env.example`.
- The rest of the pipeline is unchanged.

No model-specific code exists outside `modules/ai/providers/`.
