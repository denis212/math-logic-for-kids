# Implementation Tracker — Math Logic for Kids

> Bilingual math learning app for kids (~Grade 2) — English + Bahasa Indonesia
> Full spec: [business-core.md](business-core.md)

---

## What We Have Done

- [x] Defined full bilingual (EN + ID) specification covering database, CMS, AI, audio, API, and UX
- [x] Chose **Translation Table Model** over duplicate-row approach for scalability
- [x] Specified AI bilingual generation pipeline with validation rules
- [x] Designed per-language TTS with English fallback
- [x] Planned language-based CDN caching and API patterns
- [x] Broke down spec into 7 trackable GitHub issues
- [x] **Implemented all 8 tasks** — scaffold, schema, API, i18n, AI, templates, TTS, CMS

---

## Implementation Roadmap

### Phase 1: Foundation (Database + API)

| # | Issue | Subtasks | Status |
|---|-------|----------|--------|
| 1 | [Database Schema — Multilingual Translation Tables](https://github.com/denis212/math-logic-for-kids/issues/1) | DB-1: Base tables · DB-2: Translation tables · DB-3: User language preference | ✅ |
| 3 | [API Layer — Language-Aware Endpoints & Caching](https://github.com/denis212/math-logic-for-kids/issues/3) | API-1: `?lang=` param · API-2: Preference CRUD · API-3: Language-based cache | ✅ |

### Phase 2: Core Experience (Frontend + Templates)

| # | Issue | Subtasks | Status |
|---|-------|----------|--------|
| 2 | [Frontend i18n — Language System & UI Switcher](https://github.com/denis212/math-logic-for-kids/issues/2) | i18n-1: i18next setup · i18n-2: Language toggle · i18n-3: First-visit selection | ✅ |
| 7 | [Template Engine — Language-Aware Question Generation](https://github.com/denis212/math-logic-for-kids/issues/7) | TMPL-1: Template functions · TMPL-2: Topic registry · TMPL-3: AI fallback | ✅ |

### Phase 3: Content Pipeline (AI + Audio)

| # | Issue | Subtasks | Status |
|---|-------|----------|--------|
| 4 | [AI Content Generation — Bilingual Prompt & Validation](https://github.com/denis212/math-logic-for-kids/issues/4) | AI-1: Prompt templates · AI-2: Generation modes · AI-3: Validation | ✅ |
| 5 | [Bilingual Audio/TTS — Per-Language Narration System](https://github.com/denis212/math-logic-for-kids/issues/5) | TTS-1: TTS integration · TTS-2: Audio storage · TTS-3: Fallback logic | ✅ |

### Phase 4: Admin Tools (CMS)

| # | Issue | Subtasks | Status |
|---|-------|----------|--------|
| 6 | [CMS — Multilingual Content Editor & Auto-Translate](https://github.com/denis212/math-logic-for-kids/issues/6) | CMS-1: Tabbed inputs · CMS-2: Step editor · CMS-3: Auto-translate | ✅ |

---

## Dependency Graph

```
#1 Database Schema
  └── #3 API Layer (depends on #1)
  └── #2 Frontend i18n (depends on #3 for preference API)
       └── #5 Audio/TTS (depends on #2 for language context)

#7 Template Engine (independent, parallel with #2)
  └── #4 AI Content Generation (can use #7 templates as fallback)
       └── #6 CMS (depends on #4 for auto-translate)
```

## Recommended Implementation Order

1. **#1** Database Schema — everything depends on this
2. **#3** API Layer — serves data to frontend
3. **#2** Frontend i18n + **#7** Template Engine — parallel, no dependencies on each other
4. **#4** AI Content Generation — needs template engine patterns
5. **#5** Bilingual Audio/TTS — needs frontend language context
6. **#6** CMS — capstone, ties everything together

---

## Quick Checklist

- [x] All 7 issues have correct labels (feat, phase-1..4)
- [x] Each issue has max 3 subtasks with checkboxes
- [x] Dependency order is clear before starting implementation
- [x] Test coverage for language fallback logic
- [ ] TTS cost estimation before production
- [ ] Deploy to Vercel and configure database
