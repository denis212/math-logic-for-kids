# AI Provider Setup — OpenRouter

The app uses **OpenRouter API** for generating bilingual math content (English + Bahasa Indonesia). This design allows model swapping via environment variables without code changes.

## Setup Instructions

### 1. Get OpenRouter API Key

1. Go to [openrouter.ai](https://openrouter.ai/)
2. Sign up / log in
3. Navigate to API Keys section
4. Create a new API key

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
OPENROUTER_API_KEY=sk-or-v1-your-api-key-here
OPENROUTER_MODEL=google/gemini-2.0-flash-001
```

### 3. Supported Models

Any model available on OpenRouter can be used. Set `OPENROUTER_MODEL` in `.env.local`:

| Model | Recommended For | Cost | Notes |
|-------|-----------------|------|-------|
| `google/gemini-2.0-flash-001` | Default bilingual generation | Low | Fast, good quality |
| `anthropic/claude-3-haiku` | High quality | Medium | Excellent EN/ID support |
| `openai/gpt-4o-mini` | Budget | Very Low | Good bilingual support |
| `meta-llama/llama-3.2-3b-instruct` | Free | Free | Lower quality but free |

## Usage

The AI is used in three ways:

### 1. Content Generation via API

Generate bilingual math questions using the API endpoint:

**Route:** `POST /api/ai/generate`

**Request:**
```json
{
  "topic": "multiplication as repeated addition"
}
```

**Response:**
```json
{
  "question": {
    "en": "If you have 3 groups of 4 apples, how many apples do you have altogether?",
    "id": "Jika kamu memiliki 3 kelompok 4 apel, berapa apel yang kamu miliki?"
  },
  "answer": "12",
  "steps": [
    {
      "order": 1,
      "explanation": {
        "en": "Count the apples in each group. Each group has 4 apples.",
        "id": "Hitung apel di setiap kelompok. Setiap kelompok memiliki 4 apel."
      },
      "narration": {
        "en": "Each group has 4 apples.",
        "id": "Setiap kelompok memiliki 4 apel."
      }
    }
  ]
}
```

**Example using curl:**
```bash
curl -X POST http://localhost:3000/api/ai/generate \
  -H "Content-Type: application/json" \
  -d '{"topic": "multiplication as repeated addition"}'
```

### 2. Content Generation via Admin CMS

1. Visit `http://localhost:3000/_admin/questions/new`
2. Click "Generate with AI" button
3. Enter the topic you want (e.g., "multiplication as repeated addition")
4. Review the generated bilingual content
5. Edit if needed, then save to database

### 3. Auto-Translate (Admin CMS)
- Sends English content to AI
- AI generates natural Bahasa Indonesia translation
- Admin reviews before saving

## Available Math Topics

The system currently supports these topics:

| Topic | Description | Grade Level |
|-------|-------------|-------------|
| Multiplication | X groups of Y items | 2 |
| Addition | Basic addition problems | 1-2 |
| Subtraction | Take-away problems | 1-2 |
| Division | Sharing equally | 2-3 |
| Fractions | Basic fractions (1/2, 1/4) | 2-3 |

### Suggested Topics to Generate

You can generate questions for any Grade 1-3 math topic:

- **Geometry:** shapes, patterns, positions
- **Measurement:** length, weight, capacity, time
- **Money:** counting coins, making change
- **Data:** reading graphs, counting tally marks
- **Number Sense:** even/odd, comparing numbers
- **Word Problems:** real-life math scenarios

### How to Add a New Topic

1. **Generate questions** via API or CMS for your desired topic
2. **Create a template** (optional, for faster generation):
   - Create `src/lib/templates/[topic-name].ts`
   - Add to `src/lib/templates/registry.ts`
3. **Create topic entry** in database via CMS:
   - Visit `http://localhost:3000/_admin/topics/new`
   - Enter topic details in EN/ID
4. **Assign questions** to the topic when creating them

## Model Selection Tips

- For kids' content: Use models good at simple language
- For bilingual: `claude-3-haiku` or `gemini-2.0-flash` handle EN/ID well
- For budget: `gpt-4o-mini` is very affordable

## Rate Limits & Costs

- OpenRouter rate limits depend on underlying model
- Monitor usage at [openrouter.ai/usage](https://openrouter.ai/usage)
- Cache responses in CMS to regenerate costs

## Troubleshooting

**Error: OPENROUTER_API_KEY not set**
→ Add the key to `.env.local`

**Error: Validation failed**
→ The AI returned invalid JSON or missing languages. Try again or use a different model.

**Error: No JSON found in AI response**
→ The model didn't output JSON. Try a model with better JSON compliance like `claude-3-haiku`.
