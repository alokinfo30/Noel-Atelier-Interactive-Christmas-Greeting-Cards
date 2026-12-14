import { GoogleGenAI } from '@google/genai';

const RELATIONSHIP_LABELS: Record<string, string> = {
  parents: 'parents (warm, respectful, deeply loving)',
  bestFriend: 'best friend (joyful, personal, celebratory)',
  partner: 'romantic partner (affectionate, poetic, intimate)',
  colleague: 'boss or colleague (gracious, polished, appreciative)',
  kids: 'children (magical, playful, filled with Santa wonder)',
};

const STYLE_LABELS: Record<string, string> = {
  heartfelt: 'warm, poetic, and heartfelt',
  funny: 'lighthearted, witty, and playfully festive',
  hinglish:
    'warm festive Hindi-English (Hinglish in clean Latin script with natural Hindi warmth like "Dil se Merry Christmas")',
  formal: 'refined, dignified, and timelessly formal',
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  ar: 'Arabic',
  zh: 'Simplified Chinese',
  ja: 'Japanese',
  ru: 'Russian',
};

const CREATIVE_LENSES = [
  'candlelit winter nostalgia and quiet gratitude',
  'sparkling midnight snowfall and fresh New Year wonder',
  'cozy fireside laughter, cinnamon warmth, and togetherness',
  'shimmering starlight over evergreen pines and bright hopes',
  'joyful sleigh-bell energy and festive celebration',
  'storybook winter enchantment and golden holiday cheer',
  'cherished shared memories and heartfelt blessings ahead',
  'crisp winter magic, warm hugs, and radiant joy',
];

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  retries = 2
): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 1.0,
        },
      });
      const text = response.text?.trim();
      if (!text) {
        throw new Error('Empty response received from Gemini.');
      }
      return text;
    } catch (err) {
      lastError = err;
      const status =
        (err as { status?: number; code?: number })?.status ??
        (err as { status?: number; code?: number })?.code;
      const isRetryable =
        status === 429 || (typeof status === 'number' && status >= 500);
      if (!isRetryable || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405);
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      return jsonResponse(
        {
          error:
            'GEMINI_API_KEY is not configured in Netlify environment variables.',
        },
        500
      );
    }

    const body = (await req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    const rawRecipient =
      typeof body.recipientName === 'string'
        ? body.recipientName.trim().slice(0, 40)
        : '';
    const rawSender =
      typeof body.senderName === 'string'
        ? body.senderName.trim().slice(0, 40)
        : '';
    const relationshipKey =
      typeof body.relationship === 'string' ? body.relationship : 'bestFriend';
    const styleKey =
      typeof body.style === 'string' ? body.style : 'heartfelt';
    const langKey = typeof body.language === 'string' ? body.language : 'en';
    const previousWish =
      typeof body.previousWish === 'string'
        ? body.previousWish.trim().slice(0, 220)
        : '';
    const clientSeed =
      typeof body.seed === 'string'
        ? body.seed.slice(0, 32)
        : String(Date.now());

    const recipient = rawRecipient || 'a dear loved one';
    const relationshipDesc =
      RELATIONSHIP_LABELS[relationshipKey] ?? RELATIONSHIP_LABELS.bestFriend;
    const styleDesc = STYLE_LABELS[styleKey] ?? STYLE_LABELS.heartfelt;
    const targetLanguage =
      styleKey === 'hinglish'
        ? 'Hindi/Hinglish (natural conversational Hinglish in Roman letters)'
        : LANGUAGE_NAMES[langKey] ?? 'English';

    const randomLens =
      CREATIVE_LENSES[Math.floor(Math.random() * CREATIVE_LENSES.length)];
    const uniqueEntropy = `${clientSeed}-${Math.random().toString(36).slice(2, 8)}`;

    const systemInstruction = [
      'You are an imaginative luxury holiday stationery writer crafting completely original Christmas greeting card messages.',
      'Write ONLY the greeting card body message: 2 concise, vivid sentences totaling 105 to 185 characters maximum.',
      'Every response must feel brand-new with fresh imagery and phrasing—never repeat clichés or prior wording.',
      'Do NOT include quotation marks, opening salutations like "Dear [Name]," or sign-offs like "From [Sender]" because the card renders those separately.',
      'Do NOT use hashtags or markdown formatting.',
    ].join(' ');

    const prompt = [
      `Create a brand-new, original Christmas wish for ${recipient}.`,
      rawSender ? `The sender is ${rawSender}.` : '',
      `Relationship: ${relationshipDesc}.`,
      `Style & Tone: ${styleDesc}.`,
      `Creative imagery focus: ${randomLens}.`,
      `Language: Write strictly in ${targetLanguage}.`,
      previousWish
        ? `Avoid repeating phrasing or structure from this previous message: "${previousWish}".`
        : '',
      `Creative variation token: ${uniqueEntropy}.`,
    ]
      .filter(Boolean)
      .join(' ');

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const rawWish = await generateWithRetry(ai, prompt, systemInstruction);
    const cleanedWish = rawWish
      .replace(/^["'“”]+|["'“”]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200);

    return jsonResponse({ wish: cleanedWish, source: 'gemini' }, 200);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to generate Christmas wish right now.';
    const status =
      (err as { status?: number })?.status === 403 ||
      (err as { status?: number })?.status === 400
        ? 400
        : (err as { status?: number })?.status === 429
          ? 429
          : 500;
    return jsonResponse({ error: message }, status);
  }
}
