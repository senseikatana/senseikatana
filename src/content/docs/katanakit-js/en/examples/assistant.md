---
title: Assistant demo
description: A tool-calling AI assistant with a confined file reader and note storage.
group: 'Examples'
order: 7000
---

# Kitt digital assistant (generic demo)

A complete assistant wiring: one capability-guarded tool reads a local knowledge
base, another persists notes, and the Express adapter exposes the conversation
over HTTP. Every block is embedded here — copy it into a project, replace the
tools with your CRM or database, and keep the same shape.

## 1. Install

```bash
npm install katanakit-js express express-rate-limit
```

`express` and `express-rate-limit` are optional peers of the assistant
subpath. `dotenv` is optional; export the variables in your shell instead if you
prefer.

## 2. Configure the assistant

Create `data/knowledge-base.md` next to the script (hours, contact details,
policies). The reader below refuses any path outside `data/`, including `..`
traversal and sibling-prefix tricks.

<details>
<summary>Example: assistant with a confined reader</summary>

```ts
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { onInitAssistant, type AiTool } from 'katanakit-js';
import { onStartAssistant } from 'katanakit-js/adapters/assistant';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), 'data');
await mkdir(dataDir, { recursive: true });

/** Resolves `requested` inside `data/`, rejecting traversal and sibling prefixes. */
function confine(requested: string): string | null {
  const candidate = resolve(dataDir, requested);
  return candidate === dataDir || candidate.startsWith(dataDir + sep) ? candidate : null;
}

const tools: AiTool[] = [
  {
    name: 'readFile',
    description: 'Reads a document from the local knowledge base.',
    parameters: {
      type: 'object',
      properties: { path: { type: 'string' } },
      required: ['path'],
    },
    execute: async (input) => {
      const path = confine((input as { path: string }).path);
      if (!path) return { error: 'Path is outside the knowledge base.' };
      return readFile(path, 'utf8');
    },
  },
  {
    name: 'saveNote',
    description: 'Persists a short note for a human follow-up.',
    parameters: {
      type: 'object',
      properties: { note: { type: 'string' } },
      required: ['note'],
    },
    execute: async (input) => {
      const note = (input as { note: string }).note;
      await appendFile(
        join(dataDir, 'notes.jsonl'),
        `${JSON.stringify({ note, at: new Date().toISOString() })}\n`,
      );
      return { saved: true, note };
    },
  },
];

onInitAssistant({
  systemPrompt: [
    'You are Kitt, a generic digital assistant.',
    'Use readFile on knowledge-base.md when the user asks about hours, contact or policies.',
    'Use saveNote when the user asks you to remember something.',
    'Answer clearly. If you do not know, say so.',
  ].join(' '),
  tools,
  maxSteps: 6,
});

onStartAssistant(Number(process.env.PORT ?? 3000), process.env.HOST ?? 'localhost');
```

</details>

`onInitAssistant()` stores the provider configuration and the default tool set;
`onStartAssistant()` mounts the router at `/assistant` and starts Express. If
your app already owns the server, use `onCreateAssistantRouter()` and mount it
yourself.

## 3. Environment

```env
DASHSCOPE_API_KEY=sk-...
PORT=3000
HOST=localhost
```

`onInitAssistant()` falls back to `DASHSCOPE_API_KEY` and the Kitt preset for
`baseUrl`, `model` and `systemPrompt`. Pass explicit values in the config when
you target another OpenAI-compatible provider.

## 4. Call it

```bash
curl -X POST http://localhost:3000/assistant/chat \
  -H 'content-type: application/json' \
  -d '{"message":"What are your hours?"}'
```

The response is a Safe Result. A successful call mints a session id when none
was supplied:

<details>
<summary>Example: response shape</summary>

```json
{
  "data": {
    "reply": "We are open from 09:00 to 18:00, Monday through Friday.",
    "sessionId": "9f0b7a2c-…"
  },
  "error": null,
  "ok": true
}
```

</details>

## 5. Use the core API directly

The HTTP adapter is optional. The same assistant is available as a module-level
helper, which is useful in a worker, a CLI or an existing route handler.

<details>
<summary>Example: reply without HTTP</summary>

```ts
import { onInitAssistant, onReply } from 'katanakit-js';

onInitAssistant({ model: 'qwen3.8-max' });

const result = await onReply(undefined, 'What are your hours?');
if (result.ok) {
  console.log(result.data.reply, result.data.sessionId);
} else {
  console.error(result.error.status, result.error.message);
}
```

</details>

## Tools in this demo

| Tool       | What it does                                                      |
| ---------- | ----------------------------------------------------------------- |
| `readFile` | Reads `data/knowledge-base.md` (edit that file for your product). |
| `saveNote` | Appends a JSON line to `data/notes.jsonl`.                        |

Replace both `execute` functions with your CRM, database or ticket system. Keep
the `{ name, description, parameters, execute }` shape: `parameters` is a JSON
Schema object and `execute` may be sync or async.

Sessions are owned by the router that mints them; pass `resolveSubject` in the
router options to authorize reads and deletes per user.
