// ---------------------------------------------------------------------------
// ai.js — the BYOK AI remainder. The rules engine is the engine; this is the
// cherry. It only ever sees rows the deterministic layer could not place.
//
//   - GROUNDED: the model must return a category from the FIXED taxonomy only,
//     plus a confidence (0–1) and a one-line reason. It never sees or alters
//     amounts in a way that changes the books — amounts stay local.
//   - BYOK, local-first: the key lives in memory (or, opt-in, in localStorage
//     with a plaintext warning) and is sent to exactly one place: the provider
//     you choose, via a direct browser call.
//   - MULTI-PROVIDER: Anthropic, OpenAI, Google (Gemini) and Groq are all
//     supported. Each speaks its own wire format; we normalise behind one call.
//   - Vision: image receipts are first read by a vision call that extracts
//     { merchant, date, total } so they can be reconciled and categorised.
// ---------------------------------------------------------------------------
import { CATEGORIES, isValidCategory, UNCATEGORIZED } from './categorize.js'

// ---- Providers ------------------------------------------------------------
// Each provider declares where it lives, how its keys look, and which models
// are offered. `vision` flags whether the *default* path can read images.
export const PROVIDERS = {
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic',
    endpoint: 'api.anthropic.com',
    keyPrefix: 'sk-ant-',
    keyHint: 'sk-ant-…',
    models: [
      { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6 — vision, balanced (recommended)', vision: true },
      { id: 'claude-opus-4-8', label: 'Claude Opus 4.8 — vision, highest quality', vision: true },
    ],
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    endpoint: 'api.openai.com',
    keyPrefix: 'sk-',
    keyHint: 'sk-…',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o mini — vision, fast (recommended)', vision: true },
      { id: 'gpt-4o', label: 'GPT-4o — vision, highest quality', vision: true },
    ],
  },
  google: {
    id: 'google',
    label: 'Google Gemini',
    endpoint: 'generativelanguage.googleapis.com',
    keyPrefix: 'AIza',
    keyHint: 'AIza…',
    models: [
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash — vision, fast (recommended)', vision: true },
      { id: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro — vision, highest quality', vision: true },
    ],
  },
  groq: {
    id: 'groq',
    label: 'Groq',
    endpoint: 'api.groq.com',
    keyPrefix: 'gsk_',
    keyHint: 'gsk_…',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B — very fast, text only', vision: false },
      { id: 'llama-3.2-90b-vision-preview', label: 'Llama 3.2 90B — vision', vision: true },
    ],
  },
}

export const PROVIDER_LIST = Object.values(PROVIDERS)
export const DEFAULT_PROVIDER = 'anthropic'

export function providerOf(id) { return PROVIDERS[id] || PROVIDERS[DEFAULT_PROVIDER] }
export function modelsFor(id) { return providerOf(id).models }
export function defaultModelFor(id) { return providerOf(id).models[0].id }
export function modelSupportsVision(providerId, modelId) {
  const m = providerOf(providerId).models.find((x) => x.id === modelId)
  return !!(m && m.vision)
}
export function keyLooksValid(providerId, k) {
  const p = providerOf(providerId)
  return String(k || '').trim().startsWith(p.keyPrefix)
}

// Back-compat constants (Anthropic remains the default provider).
export const ANTHROPIC_ENDPOINT = PROVIDERS.anthropic.endpoint
export const MODELS = PROVIDERS.anthropic.models
export const DEFAULT_MODEL = PROVIDERS.anthropic.models[0].id
export const KEY_PREFIX = PROVIDERS.anthropic.keyPrefix

const BATCH = 30

// ---- Wire-format adapters -------------------------------------------------
// Internal content is a normalised list of parts:
//   { type:'text', text }  |  { type:'image', mime, base64 }
function toAnthropicContent(parts) {
  return parts.map((p) =>
    p.type === 'image'
      ? { type: 'image', source: { type: 'base64', media_type: p.mime, data: p.base64 } }
      : { type: 'text', text: p.text },
  )
}
function toOpenAIContent(parts) {
  if (parts.length === 1 && parts[0].type === 'text') return parts[0].text
  return parts.map((p) =>
    p.type === 'image'
      ? { type: 'image_url', image_url: { url: `data:${p.mime};base64,${p.base64}` } }
      : { type: 'text', text: p.text },
  )
}
function toGeminiParts(parts) {
  return parts.map((p) =>
    p.type === 'image'
      ? { inline_data: { mime_type: p.mime, data: p.base64 } }
      : { text: p.text },
  )
}

function buildRequest(providerId, { apiKey, model, system, parts, maxTokens }) {
  if (providerId === 'anthropic') {
    return {
      url: 'https://api.anthropic.com/v1/messages',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: { model, max_tokens: maxTokens, temperature: 0, system, messages: [{ role: 'user', content: toAnthropicContent(parts) }] },
    }
  }
  if (providerId === 'openai' || providerId === 'groq') {
    const base = providerId === 'groq' ? 'https://api.groq.com/openai/v1' : 'https://api.openai.com/v1'
    return {
      url: `${base}/chat/completions`,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: {
        model,
        temperature: 0,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: toOpenAIContent(parts) },
        ],
      },
    }
  }
  // google (Gemini)
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    headers: { 'content-type': 'application/json' },
    body: {
      systemInstruction: { parts: [{ text: system }] },
      generationConfig: { temperature: 0, maxOutputTokens: maxTokens },
      contents: [{ role: 'user', parts: toGeminiParts(parts) }],
    },
  }
}

function extractResponseText(providerId, data) {
  if (providerId === 'anthropic') {
    if (!Array.isArray(data.content)) throw new Error('The model returned an empty response.')
    return data.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim()
  }
  if (providerId === 'openai' || providerId === 'groq') {
    const msg = data.choices?.[0]?.message?.content
    if (!msg) throw new Error('The model returned an empty response.')
    return String(msg).trim()
  }
  // google
  const parts = data.candidates?.[0]?.content?.parts
  if (!Array.isArray(parts)) throw new Error('The model returned an empty response.')
  return parts.map((p) => p.text || '').join('\n').trim()
}

function friendlyError(providerId, status, body) {
  const name = providerOf(providerId).label
  const msg = body?.error?.message || body?.error?.[0]?.message
  if (status === 401) return `${name} rejected the API key (401). Check the key and try again.`
  if (status === 403) return `${name} denied access (403). This key may lack access to this model.`
  if (status === 404) return `Model not found at ${name} (404). Try a different model.`
  if (status === 429) return `Rate limited by ${name} (429). Wait a moment and retry.`
  if (status >= 500) return `${name} had a server error (${status}). Try again shortly.`
  return msg ? `${name} request failed (${status}): ${msg}` : `${name} request failed (${status}).`
}

async function callModel({ providerId, apiKey, model, system, parts, maxTokens = 1500, signal }) {
  const req = buildRequest(providerId, { apiKey, model, system, parts, maxTokens })
  let res
  try {
    res = await fetch(req.url, { method: 'POST', signal, headers: req.headers, body: JSON.stringify(req.body) })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error(`Could not reach ${providerOf(providerId).endpoint} — check your connection.`)
  }
  if (!res.ok) {
    let b = null
    try { b = await res.json() } catch { /* non-JSON */ }
    throw new Error(friendlyError(providerId, res.status, b))
  }
  const data = await res.json()
  return extractResponseText(providerId, data)
}

function extractJson(text) {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const body = fence ? fence[1] : text
  const start = body.search(/[[{]/)
  if (start < 0) throw new Error('No JSON in model response.')
  const slice = body.slice(start)
  try { return JSON.parse(slice) } catch { /* fall through */ }
  const end = Math.max(slice.lastIndexOf(']'), slice.lastIndexOf('}'))
  if (end > 0) return JSON.parse(slice.slice(0, end + 1))
  throw new Error('Could not parse JSON from model response.')
}

// ---- Categorisation of the ambiguous remainder ---------------------------
const CAT_SYSTEM = `You are the categorisation layer of "Ledger Lens", a startup expense tool. A deterministic rules engine has already categorised every transaction it could. You only receive the leftover rows it could not place.

For EACH row, assign exactly one category from this FIXED list — never invent a category:
${CATEGORIES.map((c) => `- ${c}`).join('\n')}

Hard rules:
- Choose the single best-fitting category from the list above, verbatim.
- NEVER output a number, amount, or any figure. You only classify; you never touch amounts.
- If a row is clearly money coming IN (a deposit, refund, investment, customer payment) rather than a business expense, categorise it as "Other".
- confidence is your certainty from 0 to 1 (use <0.7 when genuinely unsure).
- reason is ONE short clause (max ~8 words) naming the signal you used.

Return ONLY a JSON array, one object per input row, in the same order:
[{"id":"<row id>","category":"<one of the list>","confidence":0.0,"reason":"<short>"}]`

function rowForPrompt(t) {
  return { id: t.id, merchant: t.merchant || '', description: t.description || '', direction: t.amount >= 0 ? 'money in' : 'money out' }
}

// Categorise a list of (uncategorised) rows. Returns a map id -> {category,
// confidence, reason}. Amounts are never sent — only the spend direction.
export async function categorizeWithAI({ rows, provider = DEFAULT_PROVIDER, apiKey, model, onProgress, signal }) {
  const mdl = model || defaultModelFor(provider)
  const result = {}
  const batches = []
  for (let i = 0; i < rows.length; i += BATCH) batches.push(rows.slice(i, i + BATCH))

  let done = 0
  for (const batch of batches) {
    const user = `Categorise these ${batch.length} transactions. Return the JSON array only.\n\n${JSON.stringify(batch.map(rowForPrompt), null, 2)}`
    const text = await callModel({ providerId: provider, apiKey, model: mdl, system: CAT_SYSTEM, parts: [{ type: 'text', text: user }], maxTokens: 2000, signal })
    let parsed
    try { parsed = extractJson(text) } catch { parsed = [] }
    const arr = Array.isArray(parsed) ? parsed : [parsed]
    for (const item of arr) {
      if (!item || !item.id) continue
      const category = isValidCategory(item.category) ? item.category : UNCATEGORIZED
      let confidence = Number(item.confidence)
      if (!Number.isFinite(confidence)) confidence = 0.5
      confidence = Math.max(0, Math.min(1, confidence))
      result[item.id] = {
        category,
        confidence: category === UNCATEGORIZED ? 0 : confidence,
        reason: String(item.reason || 'AI classification').slice(0, 80),
      }
    }
    done += batch.length
    onProgress?.(done, rows.length)
  }
  return result
}

// ---- Vision: read an image receipt ---------------------------------------
const RECEIPT_SYSTEM = `You read a single expense receipt image for "Ledger Lens" and extract its fields. Return ONLY a JSON object:
{"merchant":"<store/vendor name>","date":"YYYY-MM-DD or null","total":<number or null>,"category":"<one of the fixed list or null>"}

The fixed category list: ${CATEGORIES.join(', ')}.
Rules: report the grand total as a plain number (no currency symbol). If a field is unreadable, use null. Do not guess wildly. Category must be from the list or null.`

export async function readReceiptImage({ image, provider = DEFAULT_PROVIDER, apiKey, model, signal }) {
  const mdl = model || defaultModelFor(provider)
  if (!modelSupportsVision(provider, mdl)) {
    throw new Error(`${providerOf(provider).label} model "${mdl}" can't read images. Pick a vision model.`)
  }
  const parts = [
    { type: 'image', mime: image.mime, base64: image.base64 },
    { type: 'text', text: 'Extract this receipt. Return the JSON object only.' },
  ]
  const text = await callModel({ providerId: provider, apiKey, model: mdl, system: RECEIPT_SYSTEM, parts, maxTokens: 400, signal })
  const obj = extractJson(text)
  return {
    merchant: obj.merchant ? String(obj.merchant).slice(0, 48) : '',
    date: obj.date && /^\d{4}-\d{2}-\d{2}$/.test(obj.date) ? obj.date : null,
    total: Number.isFinite(Number(obj.total)) ? Math.abs(Number(obj.total)) : null,
    category: isValidCategory(obj.category) ? obj.category : null,
  }
}
