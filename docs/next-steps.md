# Next Steps — Current Status & Remaining Work

> Last Updated: 2026-04-26 - AI Generation & Topics Admin Complete

## ✅ Completed Work

### Core Implementation (Day 1 + Day 2)

| Component | Status | Key Files |
|-----------|--------|-----------|
| Database Schema | ✅ | [`src/db/schema.ts`](../src/db/schema.ts) |
| Frontend i18n | ✅ | [`src/lib/i18n/`](../src/lib/i18n/) |
| API Layer | ✅ | [`src/app/api/`](../src/app/api/) |
| AI Provider | ✅ | [`src/app/api/ai/generate/route.ts`](../src/app/api/ai/generate/route.ts) |
| Template Engine | ✅ | [`src/lib/templates/`](../src/lib/templates/) |
| CMS Editor | ✅ | [`src/app/admin/`](../src/app/admin/) |
| TTS System | ✅ | Browser Web Speech API in question play page |
| Student Pages | ✅ | Topics, Questions, Question Play |

### Content Expansion (Day 3)

| Component | Status | Key Files |
|-----------|--------|-----------|
| Templates for 5 Topics | ✅ | [`src/lib/templates/`](../src/lib/templates/) (5 templates) |
| Expanded Seed Data | ✅ | [`src/db/seed-samples.ts`](../src/db/seed-samples.ts) |
| 5 Topics with Translations | ✅ | Multiplication, Addition, Subtraction, Division, Fractions |
| 50 Questions with Translations | ✅ | 10 questions per topic (bilingual EN/ID) |
| 150 Steps with Translations | ✅ | 3 steps per question (bilingual EN/ID) |

### AI Generation System (Day 4 - 2026-04-26)

| Component | Status | Key Files |
|-----------|--------|-----------|
| OpenRouter Integration | ✅ | [`src/lib/ai/provider.ts`](../src/lib/ai/provider.ts) |
| Gemini Flash 2.0 | ✅ | Configured in `.env.local` |
| AI Generation Endpoint | ✅ | [`src/app/api/ai/generate/route.ts`](../src/app/api/ai/generate/route.ts) |
| Validation | ✅ | [`src/lib/ai/validate.ts`](../src/lib/ai/validate.ts) |
| Topics Admin UI | ✅ | [`src/app/admin/topics/`](../src/app/admin/topics/) |
| Topics API POST | ✅ | [`src/app/api/topics/route.ts`](../src/app/api/topics/route.ts) |

**What was added:**
- AI-powered bilingual question generation using OpenRouter + Gemini Flash 2.0
- Topics management UI (create, list topics)
- POST endpoint for creating new topics
- Fixed route group naming issue (`_admin` → `admin`)
- Removed restrictive word count validation that was causing failures

### Student Experience Flow

**Complete flow working:**
1. Visit `http://localhost:3000` → Language selector (first visit)
2. Select language → Redirect to `/topics`
3. Topics list → Click topic → `/questions?topicId=xxx`
4. Questions list → Click question → `/questions/[id]`
5. Answer question → Feedback shown
6. If wrong → Steps with TTS narration appear
7. Click "Next" → Return to questions list

### Admin Experience Flow

**Complete flow working:**
1. Visit `http://localhost:3000/admin` → Admin CMS
2. Go to Topics → See all topics
3. Click "New Topic" → Create new topic with EN/ID translations
4. Go to Questions → See all questions
5. Click "New Question" → Select topic → Click "✨ Generate Bilingual Question"
6. AI generates bilingual content → Review and save

### Database & Data

| Task | Status | Command |
|------|--------|---------|
| Migrations | ✅ Applied | `bun run db:migrate` |
| Languages | ✅ Seeded | `bun run db:seed` |
| Sample Data | ✅ Seeded | `bun run src/db/seed-samples.ts` |
| Data Verification | ✅ | `bun run src/db/verify-data.ts` |

**Current Data:**
- 6 topics (Multiplication, Addition, Subtraction, Division, Fractions, Telling Time) with EN/ID translations
- 50+ questions with EN/ID translations
- 150+ steps with bilingual translations

### GitHub Issues

All 7 initial issues can be closed:
- ✅ #1 Database Schema
- ✅ #2 Frontend i18n
- ✅ #3 API Layer
- ✅ #4 AI Provider
- ✅ #5 TTS System
- ✅ #6 CMS
- ✅ #7 Templates

### Bug Fixes Applied

1. **Hydration Error** — Disabled `useSuspense: false` in i18n config
2. **Route Conflict** — Renamed `(admin)` → `_admin` → `admin` (Next.js 16 compatibility)
3. **i18n Provider Blocking** — Removed `isInitialized` check
4. **Recursive Call** — Fixed `client-home.tsx` useEffect hooks
5. **405 Method Not Allowed** — Added GET handler to `/api/questions` route
6. **Seed Data Type** — Fixed difficulty from string to integer
7. **Difficulty Display** — Updated questions page to handle integer difficulty
8. **Next.js 15/16 Params** — Made params async in dynamic route handlers
9. **AI Validation Failures** — Removed restrictive word count validation
10. **Admin 404** — Created `page.tsx` in admin route group, renamed `_admin` to `admin`

---

## 📋 Remaining Work

### Priority 1: Content Generation ✅ COMPLETE

**Status:** Completed on 2026-04-26

**Completed Tasks:**
- ✅ AI-powered bilingual question generation
- ✅ OpenRouter + Gemini Flash 2.0 integration
- ✅ Topics management UI
- ✅ POST endpoint for creating topics

---

### Priority 2: User Authentication

**Status:** Not started

**Tasks:**
- [ ] Design auth flow (Google OAuth, email/password, or simple name input)
- [ ] Create users table integration
- [ ] Implement login/register pages
- [ ] Store user ID in localStorage after login
- [ ] Update attempts API to use real user IDs
- [ ] Add user profile page

**Notes:** Currently using "anonymous" userId for attempts.

### Priority 3: Progress Tracking

**Status:** Not started

**Tasks:**
- [ ] Dashboard showing completed questions per topic
- [ ] Progress bars for each topic
- [ ] Streak/consistency tracking
- [ ] Question history view
- [ ] Performance analytics (correct rate per topic)

### Priority 4: Gamification

**Status:** Not started

**Tasks:**
- [ ] Points system (points for correct answers)
- [ ] Badges/achievements
- [ ] Level progression
- [ ] Leaderboard (optional)
- [ ] Celebration animations

### Priority 5: Additional Question Types

**Status:** Not started

**Tasks:**
- [ ] Multiple choice questions
- [ ] Fill-in-the-blank
- [ ] Drag-and-drop ordering
- [ ] Visual/math input
- [ ] Word problems with images

### Priority 6: Testing

**Status:** Not started

**Tasks:**
- [ ] Set up test framework (Vitest or Jest)
- [ ] Unit tests for API routes
- [ ] Component tests for pages
- [ ] E2E tests with Playwright
- [ ] Language switching tests

---

## 🛠️ Quick Reference

### Development Commands

```bash
# Start development server
bun run dev

# Database
bun run db:studio              # Open Drizzle Studio
bun run db:push                # Push schema changes
bun run src/db/verify-data.ts  # Check current data
bun run src/db/cleanup-samples.ts  # Clear sample data
bun run src/db/seed-samples.ts  # Re-seed sample data

# Linting
bun run lint                   # Run ESLint

# Build
bun run build
bun run start
```

### Admin URLs

- **Topics List:** `http://localhost:3000/admin/topics`
- **New Topic:** `http://localhost:3000/admin/topics/new`
- **Questions List:** `http://localhost:3000/admin/questions`
- **New Question:** `http://localhost:3000/admin/questions/new`

### API Endpoints

```bash
# List topics (with language filter)
GET /api/topics?lang=en

# Create new topic
POST /api/topics
Body: { slug, gradeLevel, orderIndex, titleEn, titleId, descriptionEn, descriptionId }

# Generate bilingual question with AI
POST /api/ai/generate
Body: { topic: "telling time" }

# List questions by topic
GET /api/questions?topicId=xxx&lang=en

# Create new question
POST /api/questions
```

### Environment Variables

```env
# Database (Neon)
DATABASE_URL="postgresql://..."

# OpenRouter AI
OPENROUTER_API_KEY="sk-or-v1-..."
OPENROUTER_MODEL="google/gemini-2.0-flash-001"
```

### File Structure

```
src/
├── app/
│   ├── client-home.tsx          # Landing + language selection
│   ├── topics/page.tsx          # Topics list
│   ├── questions/
│   │   ├── page.tsx            # Questions list by topic
│   │   └── [id]/page.tsx      # Question play page
│   ├── admin/                  # Admin CMS (renamed from _admin)
│   │   ├── layout.tsx          # Admin layout with sidebar
│   │   ├── topics/             # Topics management
│   │   │   ├── page.tsx        # List topics
│   │   │   └── new/page.tsx    # Create new topic
│   │   └── questions/          # Questions management
│   │       ├── page.tsx        # List questions
│   │       └── new/page.tsx    # Create new question (with AI generation)
│   └── api/
│       ├── topics/            # Topic endpoints (GET, POST)
│       ├── questions/         # Question endpoints
│       ├── steps/             # Step endpoints
│       ├── attempts/          # Attempt tracking
│       ├── ai/                # AI generation (POST)
│       └── tts/               # TTS generation
├── components/
│   ├── student-header.tsx      # Student header
│   ├── language-switcher.tsx   # Language toggle
│   ├── language-selector.tsx   # First-visit selection
│   └── admin/                 # Admin components
│       ├── bilingual-input.tsx
│       ├── step-editor.tsx
│       └── auto-translate-button.tsx
├── db/
│   ├── schema.ts               # Database schema
│   ├── client.ts               # DB connection
│   ├── seed.ts                 # Language seeding
│   └── seed-samples.ts         # Sample data
└── lib/
    ├── i18n/                   # i18next config
    ├── templates/              # Question templates
    ├── ai/                     # AI generation
    │   ├── provider.ts         # OpenRouter integration
    │   ├── generate.ts         # Generation logic
    │   ├── validate.ts         # Validation (no word count limits)
    │   └── types.ts            # TypeScript types
    └── api/
        └── lang.ts            # Language param helper
```

### Important API Notes

**Next.js 15/16 Dynamic Routes:**
```typescript
// ✅ CORRECT - params is a Promise
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;  // Must await!
  // ...
}
```

**AI Generation:**
```bash
# Generate any topic - doesn't need to exist in database first
curl -X POST http://localhost:3000/api/ai/generate \
  -H "Content-Type: application/json" \
  -d '{"topic": "geometry shapes"}'
```

**Difficulty Values:**
- 1 = Easy (Mudah)
- 2 = Medium (Sedang)
- 3 = Hard (Sulit)

**Language Codes:**
- `en` = English
- `id` = Bahasa Indonesia

**Language Persistence:**
- Stored in `localStorage` under key `math_kids_lang`
- Default: `en`

---

## 📝 Known Issues (Non-Blocking)

1. **i18next Instance Warning** - Occasionally shows in console but doesn't affect functionality
2. **Web Speech API Voice** - May default to system voice if language-specific voice not available
3. **Route Group Naming** - Must use `admin/` not `_admin/` for Next.js 16 compatibility

---

## 🎯 Next Immediate Action

### Option 1: Generate More Content

Use the AI generation system to add more questions:

**Via Admin UI:**
1. Visit `http://localhost:3000/admin/topics/new`
2. Create new topics: Geometry, Money, Measurement, Data
3. Visit `http://localhost:3000/admin/questions/new`
4. Select topic → Click "✨ Generate Bilingual Question"
5. Review and save

**Via API:**
```bash
# Create a topic first
curl -X POST http://localhost:3000/api/topics \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "geometry-shapes",
    "gradeLevel": 2,
    "orderIndex": 7,
    "titleEn": "Geometry Shapes",
    "titleId": "Geometri Bentuk",
    "descriptionEn": "Learn about 2D and 3D shapes",
    "descriptionId": "Pelajari tentang bentuk 2D dan 3D"
  }'

# Then generate questions for it
curl -X POST http://localhost:3000/api/ai/generate \
  -H "Content-Type: application/json" \
  -d '{"topic": "geometry shapes"}'
```

### Option 2: Start User Authentication

1. Design auth flow (Google OAuth, email/password, or simple name input)
2. Create users table integration
3. Implement login/register pages
4. Store user ID in localStorage after login
5. Update attempts API to use real user IDs
6. Add user profile page

---

## 📚 Documentation Index

- [Business Core Specification](business-core.md) - Full app specification
- [Implementation Tracker](implementation-tracker.md) - Detailed progress tracking
- [AI Setup Guide](ai-setup.md) - AI integration details
- [Plans](plans/) - Design and implementation plans
