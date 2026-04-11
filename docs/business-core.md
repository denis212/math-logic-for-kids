Excellent decision. ✅  
Adding **bilingual (English + Bahasa Indonesia)** from the beginning is architecturally correct and much cheaper than retrofitting later.

Below is the **updated full specification** with multilingual support integrated across:

- Database
- CMS
- AI generation
- UI/UX
- Audio
- API
- Production architecture
- Content workflow

This is a **production-ready internationalization (i18n) blueprint**.

---

# 🌍 MULTI-LANGUAGE SPECIFICATION UPDATE

**Supported Languages (Phase 1):**

- 🇺🇸 English (`en`)
- 🇮🇩 Bahasa Indonesia (`id`)

---

# 1️⃣ CORE STRATEGY

We will support:

✅ Bilingual content storage  
✅ Bilingual narration  
✅ Per-user language preference  
✅ AI-generated bilingual content  
✅ Runtime language switching  
✅ Future scalable (add more languages later)

---

# 2️⃣ INTERNATIONALIZATION ARCHITECTURE

There are two main strategies:

### ❌ Strategy A: Duplicate rows per language

Not scalable. Hard to maintain.

### ✅ Strategy B: Translation Table Model (Recommended)

We separate content from translation.

---

# 3️⃣ DATABASE UPDATE (MULTILINGUAL READY)

---

## TABLE: languages

```sql
CREATE TABLE languages (
    code VARCHAR(10) PRIMARY KEY, -- 'en', 'id'
    name VARCHAR(50) NOT NULL
);
```

Insert:

```sql
INSERT INTO languages (code, name) VALUES
('en', 'English'),
('id', 'Bahasa Indonesia');
```

---

## TABLE: topic_translations

```sql
CREATE TABLE topic_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
    language_code VARCHAR(10) REFERENCES languages(code),
    title VARCHAR(255),
    description TEXT,
    UNIQUE(topic_id, language_code)
);
```

---

## TABLE: question_translations

```sql
CREATE TABLE question_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    language_code VARCHAR(10) REFERENCES languages(code),
    question_text TEXT NOT NULL,
    answer VARCHAR(255),
    UNIQUE(question_id, language_code)
);
```

---

## TABLE: step_translations

```sql
CREATE TABLE step_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    step_id UUID REFERENCES steps(id) ON DELETE CASCADE,
    language_code VARCHAR(10) REFERENCES languages(code),
    explanation_text TEXT,
    narration_text TEXT,
    narration_audio_url TEXT,
    UNIQUE(step_id, language_code)
);
```

---

## TABLE: user_language_preference

```sql
CREATE TABLE user_language_preference (
    user_id UUID REFERENCES users(id),
    language_code VARCHAR(10) REFERENCES languages(code),
    PRIMARY KEY (user_id)
);
```

---

# ✅ Resulting Structure

```
topics
  └── topic_translations

questions
  └── question_translations

steps
  └── step_translations
```

---

# 4️⃣ FRONTEND I18N STRATEGY

Use:

- `i18next` or `react-intl`
- Language stored in:
  - User profile
  - Or browser localStorage

---

## UI Static Text Handling

Example:

```json
{
  "submit": {
    "en": "Submit",
    "id": "Kirim"
  }
}
```

Or use separate JSON files:

```
/locales/en.json
/locales/id.json
```

---

# 5️⃣ STUDENT EXPERIENCE (LANGUAGE FLOW)

---

## First Visit

User selects:

```
🌎 Choose Language:
[ English ]   [ Bahasa Indonesia ]
```

Saved to:

- user_language_preference
- localStorage

---

## Runtime Language Switch

Allow language toggle in header:

```
🇺🇸 EN | 🇮🇩 ID
```

Switches:

- Question text
- Steps
- Narration
- UI labels
- Audio

---

# 6️⃣ BILINGUAL AUDIO SYSTEM

Each step has per-language narration:

```sql
step_translations
  narration_text
  narration_audio_url
```

When student language = `id`:

- Play Indonesian narration
- If not available → fallback to English

---

# 🔊 TTS Flow (Updated)

When generating narration:

```
Generate TTS using:
- English voice if language = en
- Indonesian voice if language = id
```

Store separately.

---

# 7️⃣ AI CONTENT GENERATION (BILINGUAL MODE)

---

# ✅ AI Generation Modes

Admin can choose:

- Generate English only
- Generate Bahasa only
- Generate Both Languages (Recommended)

---

# ✅ AI Prompt Structure (Bilingual)

Example:

```
You are a Grade 2 math teacher.

Generate a math question about:
Topic: Multiplication as repeated addition.

Output in JSON format with both languages:

{
  "question": {
    "en": "...",
    "id": "..."
  },
  "answer": "...",
  "steps": [
    {
      "order": 1,
      "explanation": {
        "en": "...",
        "id": "..."
      },
      "narration": {
        "en": "...",
        "id": "..."
      }
    }
  ]
}

Use simple vocabulary suitable for 8-year-old children.
Ensure mathematical correctness.
```

---

# ✅ AI Validation Rules

- Both languages required
- Answer must match
- Ensure Bahasa is natural (not literal machine translation)
- Keep sentence short (< 15 words if possible)

---

# 8️⃣ CMS UPDATE (MULTILINGUAL SUPPORT)

---

## Question Editor UI Update

Instead of single input:

```
Question Text:
```

We use tabbed input:

```
[ EN ] [ ID ]
```

For each:

- Question text
- Answer
- Steps
- Narration

---

## Step Editor UI

For each step:

```
Step 1
------------------
Explanation:
  [EN text area]
  [ID text area]

Narration:
  [EN text area]
  [ID text area]
```

---

## CMS Feature: Auto-Translate Button

Admin writes English first.

Click:

```
✨ Generate Indonesian Version
```

AI generates translation with simplification.

---

# 9️⃣ TEMPLATE ENGINE (LANGUAGE-AWARE)

Templates must generate text in selected language.

Example:

```ts
function generateMultiplicationQuestion(lang: "en" | "id") {
  if (lang === "en") {
    return `${a} groups of ${b} apples`;
  }

  if (lang === "id") {
    return `${a} kelompok dengan ${b} apel`;
  }
}
```

Or AI-generated dynamic bilingual output.

---

# 🔟 UX DESIGN UPDATE (Bilingual-Friendly)

---

## Reading Load Strategy

For English mode:

- Slightly slower narration
- Highlight keywords

For Bahasa mode:

- Natural spoken rhythm
- Avoid overly formal grammar

---

## Dual Display Mode (Optional Future Feature)

Show:

```
EN: 3 × 4 = 12
ID: 3 × 4 = 12
```

Useful for bilingual learning.

---

# 1️⃣1️⃣ PRODUCTION ARCHITECTURE UPDATE

---

## 🌍 CDN Caching Strategy

Cache by language:

```
/api/questions?id=123&lang=en
/api/questions?id=123&lang=id
```

---

## ⚡ Backend Response Pattern

```
GET /api/questions/:id?lang=id
```

Backend:

1. Fetch question
2. Join translation by language
3. Fallback to English if missing

---

## 🔐 Security

Prevent AI injection:

- Strip unsafe characters
- Validate JSON schema
- Moderate content before publish

---

# 1️⃣2️⃣ FUTURE LANGUAGE EXPANSION

To add Japanese later:

1. Insert into languages table
2. Add translation rows
3. Add TTS voice
4. No schema change required ✅

---

# ✅ UPDATED COMPLETE ARCHITECTURE

| Component       | Multilingual Ready      |
| --------------- | ----------------------- |
| Database        | ✅ Translation tables   |
| CMS             | ✅ Language tabs        |
| AI              | ✅ Bilingual generation |
| Audio           | ✅ Language-based voice |
| UI              | ✅ i18n system          |
| API             | ✅ `?lang=` param       |
| CDN             | ✅ Language-based cache |
| Template Engine | ✅ Language-aware       |
| User Profile    | ✅ Language preference  |

---

# 🎯 FINAL RESULT

Your application will now:

✅ Support English & Bahasa  
✅ Store proper structured translations  
✅ Generate bilingual AI content  
✅ Narrate in both languages  
✅ Switch language instantly  
✅ Scale to more languages  
✅ Maintain clean architecture

---

If you want, next I can generate:

- ✅ Complete OpenAPI specification (with lang param)
- ✅ Full Drizzle ORM schema code (multilingual ready)
- ✅ AI prompt library per topic (EN + ID tuned prompts)
- ✅ Content quality rubric for both languages
- ✅ Cost estimation for bilingual TTS usage
- ✅ Performance optimization strategy for audio-heavy app

Which one do you want to finalize next?
