# Bilingual Math Learning App — Design Document

**Date:** 2026-04-11
**Status:** Approved
**Spec reference:** `docs/business-core.md`

---

## Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 15 (App Router) | Full-stack SSR + API routes, i18n support |
| Database | PostgreSQL + Drizzle ORM | Type-safe SQL-first, edge-ready, great DX |
| Styling | Tailwind CSS + shadcn/ui | Fast iteration for playful kids' UI |
| AI | OpenRouter API (abstracted) | Model-agnostic, swap via env var |
| i18n | i18next + react-i18next | Standard React i18n, runtime switching |
| Deployment | Vercel | Native Next.js hosting, edge functions |

---

## Project Structure

```
src/
├── app/
│   ├── (student)/          # Student-facing pages
│   ├── (admin)/            # CMS admin pages
│   └── api/                # API routes
├── components/
│   └── ui/                 # shadcn/ui components
├── db/                     # Drizzle schema, migrations, client
├── lib/
│   ├── ai/                 # OpenRouter provider abstraction
│   ├── i18n/               # i18next config + locale files
│   └── templates/          # Language-aware question templates
└── types/                  # Shared TypeScript types
```

---

## Database Schema

Translation Table Model — content entities are language-agnostic, translations in separate tables.

**Core tables:** `users`, `languages`, `topics`, `questions`, `steps`, `attempts`
**Translation tables:** `topic_translations`, `question_translations`, `step_translations`
**Preference table:** `user_language_preference`

Key constraint: `UNIQUE(entity_id, language_code)` on all translation tables.

---

## AI Provider (OpenRouter)

```
src/lib/ai/
├── provider.ts        # OpenRouter client wrapper
├── prompts/           # Bilingual prompt templates per topic
├── generate.ts        # High-level bilingual generation
└── validate.ts        # Validate output (both languages, answer match, length)
```

**Config:**
```env
OPENROUTER_API_KEY=sk-...
OPENROUTER_MODEL=google/gemini-2.0-flash-001
```

Changing models = one env var change. Setup documented in `docs/ai-setup.md`.

---

## Data Flow

**Student flow:**
1. App loads → i18n reads language from localStorage / user_preference
2. `GET /api/topics?lang=id` → topics with translations
3. Student picks topic → `GET /api/questions?topicId=xxx&lang=id`
4. Question displayed in chosen language
5. Answer → `POST /api/attempts` → if wrong, show steps in chosen language
6. Steps include narration audio URLs per language

**Admin flow:**
1. Write question in English
2. Click "Generate Indonesian Version" → AI translates naturally
3. Review in tabbed [EN] [ID] editor
4. Save → writes to `questions` + `question_translations`
5. Optionally trigger TTS for narration audio

---

## Core Patterns

- All content endpoints accept `?lang=` — backend JOINs translations, falls back to English
- AI generates both languages in one call (structured JSON)
- TTS generates audio per language, URLs stored in `step_translations`
- Language preference in `user_language_preference` table + localStorage

---

## Implementation Order (from tracker)

1. #1 Database Schema → 2. #3 API Layer → 3. #2 Frontend i18n + #7 Templates (parallel) → 4. #4 AI Generation → 5. #5 Audio/TTS → 6. #6 CMS
