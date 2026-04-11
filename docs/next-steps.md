# Next Steps — Day 2

## Summary of Day 1

### ✅ Completed

All 8 core tasks from the bilingual math learning app specification were implemented:

| # | Issue | Status | Key Commits |
|---|-------|--------|--------------|
| 1 | Database Schema | ✅ | 8e7b53b - Drizzle schema with 10 tables, translation model |
| 2 | Frontend i18n | ✅ | f43c211 - i18next, language switcher, selector |
| 3 | API Layer | ✅ | 7f82bd1 - Language-aware endpoints with fallback |
| 4 | AI Provider | ✅ | 884d070 - OpenRouter with bilingual generation |
| 5 | Template Engine | ✅ | 0712c8b - Language-aware question templates |
| 6 | CMS Editor | ✅ | 290c0cb - Multilingual editor with auto-translate |
| 7 | TTS System | ✅ | 8f9c348 - Bilingual narration with fallback |

### 🔧 Fixes Applied

1. **Hydration Error** — Disabled `useSuspense: false` in i18n config
2. **Language Selector Logic** — Only show on first visit (localStorage check)
3. **Database Connection** — Configured Neon Postgres (free, recommended)
4. **Environment Loading** — Added dotenv loading for .env.local in drizzle config and seed

---

## Current Issue

**After selecting a language, there's nothing happening except language toggle.**

The issue is that we only have:
1. A landing page with language selector
2. A welcome screen with "Welcome back!" message

**What's missing:** The actual student experience — topics, questions, answers.

---

## Day 2 Priorities (In Order)

### Priority 1: Database Setup

Run migrations and seed the languages:

```bash
bun run db:migrate
bun run db:seed
```

### Priority 2: Student-Facing Pages

Create pages that use the APIs and provide the actual learning experience.

**2A. Topics List Page** (`src/app/(student)/topics/page.tsx`)
```
- GET /api/topics?lang=en (from localStorage)
- Display topic cards in a grid
- Each card shows title and description
- Click to go to questions page
```

**2B. Questions List Page** (`src/app/(student)/questions/page.tsx`)
```
- GET /api/questions?topicId=xxx&lang=en
- Display questions with difficulty badges
- Click to play a question
- Back button to topics
```

**2C. Question Play Page** (`src/app/(student)/questions/[id]/page.tsx`)
```
- GET /api/topics/:id?lang=en (for topic context)
- GET /api/questions/:id?lang=en (for question text)
- GET /api/steps?questionId=xxx&lang=en (for steps)
- Display question + answer input
- If wrong, show steps with narration
- TTS audio player (play/pause)
- Submit answer (POST /api/attempts)
- Next question button
```

### Priority 3: Navigation & Routing

Update `client-home.tsx` to show different content based on what user is doing:

```tsx
- First visit: Language Selector
- After selecting language: Welcome screen with topics link
- On topics page: Question list
- On question page: Play mode
- In header: Always show Language Switcher
```

### Priority 4: CMS Data Integration

Wire up the CMS forms to actually save to database:

**3A. Create Question API** (`src/app/api/questions/[id]/route.ts`)
```
- POST: Create new question with all translations and steps
- PUT: Update existing question
- DELETE: Remove question
```

**3B. Auto-Translate Connection**
```
- In CMS new question page, after user fills English:
- Call POST /api/ai/generate with topic and English text
- Parse AI response
- Populate Indonesian fields automatically
- Let user review before final save
```

### Priority 5: Testing

- [ ] Test language switching on all pages
- [ ] Verify TTS audio plays (will show placeholder for now)
- [ ] Test creating a question through CMS
- [ ] Test answering a question
- [ ] Verify fallback to English when ID translation missing

---

## File Structure to Create

```
src/app/(student)/
├── layout.tsx              # Student layout with header
├── page.tsx                 # Redirect to topics
├── topics/
│   └── page.tsx            # Topics list
├── questions/
│   ├── page.tsx           # Questions list by topic
│   └── [id]/
│       └── page.tsx       # Question play page

src/app/api/questions/
├── route.ts                 # List by topic
├── [id]/
│   └── route.ts           # Create/update/delete single question
```

---

## Commands Reference

```bash
# Database (Priority 1)
bun run db:migrate          # Apply migrations
bun run db:seed             # Seed EN/ID languages
bun run db:studio           # Verify data

# Development (Priority 2-5)
bun run dev                  # Start dev server (localhost:3000)

# Build
bun run build
```

---

## Notes

1. **Database migrations** are the first blocker — you'll see an error if DATABASE_URL is wrong
2. **Student pages** should come first before connecting CMS to DB (you need data to display)
3. **Use the API** — don't mock data, the routes already exist
4. **Keep language in URL** — always pass `?lang=` based on localStorage
5. **TTS placeholder** — for now, audio will show "browser-tts" which will trigger browser speech

---

## Issue Status

| # | Issue | Status | Action |
|---|-------|--------|--------|
| 1 | Database Schema | ⏳ Open | Close after `db:migrate` succeeds |
| 2 | Frontend i18n | ✅ Ready | Can close (implementation done) |
| 3 | API Layer | ✅ Ready | Can close (implementation done) |
| 4 | AI Provider | ✅ Ready | Can close (implementation done) |
| 5 | TTS System | ✅ Ready | Can close (implementation done) |
| 6 | CMS | ✅ Ready | Can close (implementation done) |
| 7 | Templates | ✅ Ready | Can close (implementation done) |

**Recommendation:** Keep issues #2-#7 open until student pages are built and tested. This way we can verify the integration works end-to-end.
