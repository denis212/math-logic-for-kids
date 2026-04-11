# Bilingual Math Learning App — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a bilingual (EN/ID) math learning app for kids with AI-generated content, TTS narration, and a multilingual CMS.

**Architecture:** Next.js 15 App Router full-stack, PostgreSQL + Drizzle ORM for data, OpenRouter for AI, i18next for frontend i18n, Tailwind + shadcn/ui for UI.

**Tech Stack:** Next.js 15, TypeScript, Drizzle ORM, PostgreSQL, Tailwind CSS, shadcn/ui, i18next, OpenRouter API, Bun

---

## Task 1: Scaffold Next.js 15 Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `.env.example`

**Step 1: Create Next.js project**
Run: `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`

**Step 2: Install core dependencies**
Run: `npm i drizzle-orm postgres dotenv i18next react-i18next i18next-http-backend i18next-browser-languagedetector`

**Step 3: Install dev dependencies**
Run: `npm i -D drizzle-kit @types/pg`

**Step 4: Install shadcn/ui**
Run: `npx shadcn@latest init`

**Step 5: Create .env.example**
```env
DATABASE_URL=postgresql://user:password@localhost:5432/math_logic_kids
OPENROUTER_API_KEY=sk-...
OPENROUTER_MODEL=google/gemini-2.0-flash-001
```

**Step 6: Commit**
```
git add -A && git commit -m "feat: scaffold Next.js 15 project with Drizzle, i18next, shadcn"
```

---

## Task 2: Drizzle Schema — All Tables (#1)

**Files:**
- Create: `src/db/schema.ts`, `src/db/client.ts`, `drizzle.config.ts`
- Create: `drizzle/seed.ts`

**Step 1: Create schema file** with all tables from spec:
- `languages` (code, name)
- `users` (id, name, email, grade_level, created_at)
- `topics` (id, slug, grade_level, order_index, is_active)
- `topic_translations` (id, topic_id, language_code, title, description)
- `questions` (id, topic_id, difficulty, template_name, created_at)
- `question_translations` (id, question_id, language_code, question_text, answer)
- `steps` (id, question_id, order_index)
- `step_translations` (id, step_id, language_code, explanation_text, narration_text, narration_audio_url)
- `user_language_preference` (user_id, language_code)
- `attempts` (id, user_id, question_id, user_answer, is_correct, created_at)

**Step 2: Create DB client** `src/db/client.ts`
**Step 3: Create drizzle.config.ts**
**Step 4: Create seed script** `drizzle/seed.ts` — seeds `languages` with `en` and `id`
**Step 5: Generate migration** Run: `npx drizzle-kit generate`
**Step 6: Commit**
```
git add src/db/ drizzle.config.ts drizzle/ && git commit -m "feat: add Drizzle schema with multilingual translation tables (#1)"
```

---

## Task 3: API Routes — Language-Aware Endpoints (#3)

**Files:**
- Create: `src/app/api/topics/route.ts`
- Create: `src/app/api/questions/route.ts`
- Create: `src/app/api/steps/route.ts`
- Create: `src/app/api/users/[id]/language-preference/route.ts`
- Create: `src/app/api/attempts/route.ts`
- Create: `src/lib/api/lang.ts` (helper to extract lang param with fallback)

**Step 1: Create lang helper** — extracts `?lang=` from URL, defaults to `en`
**Step 2: Topics API** — GET returns topics with translations for requested language
**Step 3: Questions API** — GET by topicId, returns questions with translations
**Step 4: Steps API** — GET by questionId, returns steps with translations + audio URLs
**Step 5: Language preference API** — GET/PUT for user language preference
**Step 6: Attempts API** — POST to record student answers
**Step 7: Commit**
```
git add src/app/api/ src/lib/api/ && git commit -m "feat: add language-aware API routes with fallback (#3)"
```

---

## Task 4: Frontend i18n + Language Switcher (#2)

**Files:**
- Create: `src/lib/i18n/config.ts`, `src/lib/i18n/provider.tsx`
- Create: `public/locales/en.json`, `public/locales/id.json`
- Create: `src/components/language-switcher.tsx`
- Create: `src/components/language-selector.tsx` (first-visit screen)

**Step 1: Configure i18next** with browser language detection, localStorage persistence
**Step 2: Create locale JSON files** with all static UI strings
**Step 3: Create I18nProvider wrapper** for client components
**Step 4: Build LanguageSwitcher component** — header toggle (EN | ID)
**Step 5: Build LanguageSelector component** — full-screen first-visit language picker
**Step 6: Wire into layout.tsx**
**Step 7: Commit**
```
git add src/lib/i18n/ public/locales/ src/components/language-*.tsx src/app/layout.tsx && git commit -m "feat: add i18n system with language switcher (#2)"
```

---

## Task 5: AI Provider Abstraction — OpenRouter (#4)

**Files:**
- Create: `src/lib/ai/provider.ts`
- Create: `src/lib/ai/generate.ts`
- Create: `src/lib/ai/validate.ts`
- Create: `src/lib/ai/prompts/multiplication.ts`
- Create: `src/lib/ai/prompts/addition.ts`
- Create: `src/lib/ai/prompts/index.ts`
- Create: `src/app/api/ai/generate/route.ts`
- Create: `docs/ai-setup.md`

**Step 1: Create OpenRouter provider** — wraps chat completions API, model from env
**Step 2: Create bilingual prompt templates** for multiplication and addition topics
**Step 3: Create generation function** — builds prompt, calls provider, parses JSON
**Step 4: Create validation** — checks both languages present, answer match, sentence length < 15 words
**Step 5: Create API route** for admin-triggered generation
**Step 6: Write ai-setup.md** documentation
**Step 7: Commit**
```
git add src/lib/ai/ src/app/api/ai/ docs/ai-setup.md && git commit -m "feat: add OpenRouter AI provider with bilingual generation (#4)"
```

---

## Task 6: Template Engine — Language-Aware (#7)

**Files:**
- Create: `src/lib/templates/types.ts`
- Create: `src/lib/templates/multiplication.ts`
- Create: `src/lib/templates/addition.ts`
- Create: `src/lib/templates/registry.ts`

**Step 1: Define template types** — BilingualTemplate, TemplateFunction
**Step 2: Create multiplication template** — generates "X groups of Y apples" in EN/ID
**Step 3: Create addition template** — generates addition questions in EN/ID
**Step 4: Create registry** — maps topic slug to template, fallback to AI
**Step 5: Commit**
```
git add src/lib/templates/ && git commit -m "feat: add language-aware template engine (#7)"
```

---

## Task 7: Bilingual Audio/TTS (#5)

**Files:**
- Create: `src/lib/tts/provider.ts`
- Create: `src/lib/tts/generate.ts`
- Create: `src/app/api/tts/generate/route.ts`

**Step 1: Create TTS provider** — wraps cloud TTS (configurable: Google Cloud TTS / browser Web Speech API for dev)
**Step 2: Create audio generation function** — generates per language, stores URLs
**Step 3: Create API route** — POST to trigger TTS generation for a step
**Step 4: Implement fallback logic** — English audio when language audio missing
**Step 5: Commit**
```
git add src/lib/tts/ src/app/api/tts/ && git commit -m "feat: add bilingual TTS narration system (#5)"
```

---

## Task 8: CMS — Multilingual Editor (#6)

**Files:**
- Create: `src/app/(admin)/layout.tsx`
- Create: `src/app/(admin)/questions/page.tsx`
- Create: `src/app/(admin)/questions/new/page.tsx`
- Create: `src/components/admin/bilingual-input.tsx`
- Create: `src/components/admin/step-editor.tsx`
- Create: `src/components/admin/auto-translate-button.tsx`

**Step 1: Create admin layout** with sidebar navigation
**Step 2: Build BilingualInput component** — tabbed [EN] [ID] text input
**Step 3: Build StepEditor component** — add/remove steps with bilingual fields
**Step 4: Build AutoTranslateButton** — calls AI translate API, populates ID fields
**Step 5: Build question list page** — table of all questions
**Step 6: Build new question page** — form using BilingualInput + StepEditor
**Step 7: Commit**
```
git add src/app/\(admin\)/ src/components/admin/ && git commit -m "feat: add multilingual CMS editor with auto-translate (#6)"
```

---

## Execution Order

1. **Task 1** → Scaffold (everything depends on this)
2. **Task 2** → Database schema
3. **Task 3** → API routes (depends on schema)
4. **Task 4** → Frontend i18n (independent of API initially)
5. **Task 5** → AI provider (independent of frontend)
6. **Task 6** → Template engine (uses AI as fallback)
7. **Task 7** → TTS (uses AI for narration text)
8. **Task 8** → CMS (ties everything together)

Tasks 4, 5, 6 can run in parallel after Task 3.
