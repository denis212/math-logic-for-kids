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

### 4. Usage

The AI is used in two ways:

#### Content Generation (Admin CMS)
- Route: `POST /api/ai/generate`
- Body: `{ "topic": "multiplication as repeated addition" }`
- Response: Bilingual question with steps in both languages

#### Auto-Translate (Admin CMS)
- Sends English content to AI
- AI generates natural Bahasa Indonesia translation
- Admin reviews before saving

### 5. Model Selection Tips

- For kids' content: Use models good at simple language
- For bilingual: `claude-3-haiku` or `gemini-2.0-flash` handle EN/ID well
- For budget: `gpt-4o-mini` is very affordable

### 6. Rate Limits & Costs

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
