// Automatic check of an uploaded photo with Google Cloud Vision (server only).
//
// Looks for three things the admin should know about before approving:
//   - readable text (tags, printed brand names),
//   - known brand logos, even without text (a swoosh, the CDG heart),
//   - photos that are likely adult, racy or violent.
//
// It never blocks an upload: the result is stored on the submission and
// shown on the admin card. Without GOOGLE_VISION_API_KEY, or if Google
// doesn't answer in time, the photo is simply "not checked" (null).
//
// Uses Google's EU endpoint, so photos are processed in the EU.
// Each photo costs 3 units (one per check). The first 1,000 units of each
// check per month are free.

const API_KEY = process.env.GOOGLE_VISION_API_KEY;

const ENDPOINT = "https://eu-vision.googleapis.com/v1/images:annotate";

const TIMEOUT_MS = 8000;

export const VISION_CONFIGURED = Boolean(API_KEY);


export type Moderation = {
  // All readable text found, shortened. null = none.
  text: string | null;

  // Brand logos found, best match first. score is 0..1.
  logos: { name: string; score: number }[];

  // Which of these Google thinks are likely: adult, racy, violence.
  unsafe: string[];
};


// What Google sends back (only the parts we read).
type Likelihood = "UNKNOWN" | "VERY_UNLIKELY" | "UNLIKELY" | "POSSIBLE" | "LIKELY" | "VERY_LIKELY";

type VisionResponse = {
  responses?: {
    textAnnotations?: { description?: string }[];
    logoAnnotations?: { description?: string; score?: number }[];
    safeSearchAnnotation?: Partial<Record<"adult" | "racy" | "violence", Likelihood>>;
    error?: { message?: string };
  }[];
};


const MAX_TEXT = 300;

const UNSAFE_KINDS = ["adult", "racy", "violence"] as const;


// image: the photo as JPEG/PNG/WebP bytes. Returns null when not checked.
export async function check_photo(image: Buffer): Promise<Moderation | null> {
  if (!API_KEY) {
    return null;
  }


  const body = {
    requests: [
      {
        image: { content: image.toString("base64") },
        features: [
          { type: "TEXT_DETECTION" },
          { type: "LOGO_DETECTION", maxResults: 5 },
          { type: "SAFE_SEARCH_DETECTION" },
        ],
      },
    ],
  };


  let result: VisionResponse;

  try {
    // Key in a header, not the URL, so it can't end up in logs.
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": API_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error("vision: request failed", response.status, (await response.text()).slice(0, 300));
      return null;
    }

    result = (await response.json()) as VisionResponse;
  } catch (error) {
    console.error("vision: no answer", error);
    return null;
  }


  const answer = result.responses?.[0];

  if (!answer || answer.error) {
    console.error("vision: error in answer", answer?.error?.message);
    return null;
  }


  // The first text annotation is all the text in the photo together.
  const all_text = (answer.textAnnotations?.[0]?.description ?? "").replace(/\s+/g, " ").trim();

  // Ignore stray single characters (a seam or a pattern read as "l").
  const readable = (all_text.match(/[\p{L}\p{N}]/gu) ?? []).length >= 2;


  const logos = (answer.logoAnnotations ?? [])
    .filter((logo) => logo.description)
    .map((logo) => ({ name: logo.description!, score: Math.round((logo.score ?? 0) * 100) / 100 }));


  const safe = answer.safeSearchAnnotation ?? {};

  const unsafe = UNSAFE_KINDS.filter((kind) => safe[kind] === "LIKELY" || safe[kind] === "VERY_LIKELY");


  return {
    text: readable ? all_text.slice(0, MAX_TEXT) : null,
    logos,
    unsafe,
  };
}


// Should the admin be warned that the brand may show? (text or a logo found)
export function branding_found(moderation: Moderation | null): boolean | null {
  if (!moderation) {
    return null;
  }

  return moderation.text !== null || moderation.logos.length > 0;
}
