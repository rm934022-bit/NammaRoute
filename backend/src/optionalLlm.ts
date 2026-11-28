import { dataset } from './dataset.js';

interface OptionalLlmExtraction {
  originId: string | null;
  destinationId: string | null;
  arrivalTime: string | null;
}

/**
 * Optional OpenAI-compatible NLU enhancement when OPTIONAL_LLM_API_KEY is configured.
 * Always falls back silently to deterministic parsing if unset, unreachable, or invalid.
 */
export async function tryOptionalLlmParse(transcript: string): Promise<OptionalLlmExtraction | null> {
  const apiKey = process.env.OPTIONAL_LLM_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }

  const baseUrl = (process.env.OPTIONAL_LLM_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.OPTIONAL_LLM_MODEL?.trim() || 'gpt-4o-mini';
  const validPlaceIds = dataset.places.map((p) => `${p.id} (${p.canonicalName})`).join(', ');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `Extract originId, destinationId, and arrivalTime from an Indian public transport voice query. Valid place IDs: ${validPlaceIds}. Return JSON with keys originId, destinationId, arrivalTime (null if unclear or generic).`,
          },
          { role: 'user', content: transcript },
        ],
      }),
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content) as Partial<OptionalLlmExtraction>;
    return {
      originId: typeof parsed.originId === 'string' ? parsed.originId : null,
      destinationId: typeof parsed.destinationId === 'string' ? parsed.destinationId : null,
      arrivalTime: typeof parsed.arrivalTime === 'string' ? parsed.arrivalTime : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
