# Next Steps — Day 2

## Summary of Day 1

### ✅ Completed

All 8 core tasks from the bilingual math learning app specification were implemented:

| # | Issue | Status | Key Commits |
|---|-------|--------|--------------|
| 1 | Database Schema | ✅ | 8e7b53b - Drizzle schema with 10 tables, translation model |
| 2 | Frontend i18n | ✅ | f43c211 - i18next, language switcher, selector |
| 3 | API Layer | ✅ | 7f82bd1 - Language-aware endpoints with ?lang= param |
| 4 | AI Provider | ✅ | 884d070 - OpenRouter with bilingual generation |
| 5 | Template Engine | ✅ | 0712c8b - Language-aware question templates |
| 6 | CMS Editor | ✅ | 290c0cb - Multilingual editor with auto-translate |
| 7 | TTS System | ✅ | 8f9c348 - Bilingual narration with fallback |
| 8 | Documentation | ✅ | Multiple commits |

### 🔧 Fixes Applied

1. **Hydration Error** — Disabled `useSuspense: false` in i18n config
2. **Language Selector Logic** — Only show on first visit (localStorage check)
3. **Database Connection** — Configured Neon Postgres (free, recommended)
4. **Environment Loading** — Added dotenv loading for .env.local in drizzle config and seed
5. **App Metadata** — Updated to "Math Logic for Kids" with proper description

---

## Next Day Priorities

### Priority 1: Database Setup

The database is configured but migrations haven't been applied yet due to connection issues.

```bash
# Run these commands in order:
bun run db:migrate    # Apply schema migrations
bun run db:seed      # Seed EN/ID languages
```

After successful migration, you should be able to run:
```bash
bun run dev
```

### Priority 2: Frontend Pages

Create the student-facing pages that consume the APIs:

1. **Topics List Page** (`/topics` or `/student/topics`)
   - GET `/api/topics?lang=en`
   - Display topic cards with title/description
   - Allow topic selection

2. **Question List Page** (`/student/questions`)
   - GET `/api/questions?topicId=xxx&lang=en`
   - Display questions with difficulty indicators
   - Allow question selection

3. **Question Play Page** (`/student/questions/[id]`)
   - GET `/api/questions/:id?lang=en` for question details
   - GET `/api/steps?questionId=xxx&lang=en` for step-by-step explanation
   - TTS audio player for narration
   - Answer input and attempt submission (POST `/api/attempts`)

### Priority 3: Admin Enhancements

The CMS foundation exists but needs:

1. **API Integration** — Wire up CMS forms to actually save data:
   - POST endpoint to create questions with translations
   - PUT endpoint to edit questions
   - DELETE endpoint to remove questions

2. **Auto-Translate Integration** — Connect the button to AI API:
   - When clicked, call `POST /api/ai/generate` with question text
   - Populate Indonesian fields with AI response
   - Allow admin review before saving

3. **Real Data** — Replace mock questions with actual database queries

### Priority 4: Testing

- Test language switching (EN ↔ ID) works across all pages
- Verify TTS audio fallback to English works
- Test API with both languages
- Validate AI-generated content quality

---

## Branch Management

Current branch: `fix/with-ollama`

Recommended action:
1. Push current work to GitHub
2. Merge `fix/with-ollama` → `main` once database migrations work
3. Create feature branches for next tasks (e.g., `feat/student-pages`)

---

## File Structure Reference

```
src/
├── app/
│   ├── (admin)/          # CMS pages (done)
│   ├── (student)/        # TODO: Student pages
│   ├── api/              # API routes (done)
│   ├── page.tsx           # Landing page (done)
│   └── client-home.tsx    # Client wrapper
├── components/
│   ├── admin/            # CMS components (done)
│   ├── language-selector.tsx # Language selection (done)
│   ├── language-switcher.tsx # Language toggle (done)
│   └── ui/               # shadcn/ui components (done)
├── db/
│   ├── schema.ts          # All 10 tables (done)
│   ├── client.ts          # Drizzle DB client (done)
│   └── seed.ts           # Languages seeder (done)
├── lib/
│   ├── ai/               # OpenRouter provider (done)
│   ├── api/              # Language helper (done)
│   ├── i18n/             # i18next config (done)
│   └── templates/         # Question templates (done)
```

---

## Commands Reference

```bash
# Development
bun run dev                 # Start dev server (localhost:3000)

# Database
bun run db:generate         # Generate migration files
bun run db:migrate         # Apply migrations to DB
bun run db:push            # Push schema directly (dev only)
bun run db:studio           # Open Drizzle Studio UI
bun run db:seed            # Seed languages

# Build
bun run build              # Production build
bun run start              # Start production server
```

---

## Notes for Tomorrow

1. Database migrations are the first blocker — get them running
2. Once DB works, build student-facing pages
3. Connect CMS to real API endpoints
4. Test full language flow end-to-end
5. Consider deploying to Vercel for live testing
