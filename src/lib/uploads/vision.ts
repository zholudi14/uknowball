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
// Two requests at the same time:
//   - text + safe search on Google's EU endpoint (processed in the EU),
//   - logos on the global endpoint, because the EU endpoint doesn't
//     offer logo detection.
// If either fails, the whole photo is "not checked", so a clean result
// always means all three checks ran.
//
// Each photo costs 3 units (one per check). The first 1,000 units of each
// check per month are free.

const API_KEY = process.env.GOOGLE_VISION_API_KEY;

const EU_ENDPOINT = "https://eu-vision.googleapis.com/v1/images:annotate";

const GLOBAL_ENDPOINT = "https://vision.googleapis.com/v1/images:annotate";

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

type Annotation = {
  textAnnotations?: { description?: string }[];
  logoAnnotations?: { description?: string; score?: number }[];
  safeSearchAnnotation?: Partial<Record<"adult" | "racy" | "violence", Likelihood>>;
  error?: { message?: string };
};

type VisionResponse = {
  responses?: Annotation[];
};

type Feature = { type: string; maxResults?: number };


const MAX_TEXT = 300;

const UNSAFE_KINDS = ["adult", "racy", "violence"] as const;


// Sends one photo to one endpoint. Returns null on any failure.
async function annotate(endpoint: string, content: string, features: Feature[]): Promise<Annotation | null> {
  const body = {
    requests: [{ image: { content }, features }],
  };


  try {
    // Key in a header, not the URL, so it can't end up in logs.
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Goog-Api-Key": API_KEY! },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error("vision: request failed", endpoint, response.status, (await response.text()).slice(0, 300));
      return null;
    }

    const answer = ((await response.json()) as VisionResponse).responses?.[0];

    if (!answer || answer.error) {
      console.error("vision: error in answer", endpoint, answer?.error?.message);
      return null;
    }

    return answer;
  } catch (error) {
    console.error("vision: no answer", endpoint, error);
    return null;
  }
}


// image: the photo as JPEG/PNG/WebP bytes. Returns null when not checked.
export async function check_photo(image: Buffer): Promise<Moderation | null> {
  if (!API_KEY) {
    return null;
  }


  const content = image.toString("base64");

  const [answer, logo_answer] = await Promise.all([
    annotate(EU_ENDPOINT, content, [{ type: "TEXT_DETECTION" }, { type: "SAFE_SEARCH_DETECTION" }]),
    annotate(GLOBAL_ENDPOINT, content, [{ type: "LOGO_DETECTION", maxResults: 5 }]),
  ]);

  if (!answer || !logo_answer) {
    return null;
  }


  // The first text annotation is all the text in the photo together.
  const all_text = (answer.textAnnotations?.[0]?.description ?? "").replace(/\s+/g, " ").trim();

  // Ignore stray single characters (a seam or a pattern read as "l").
  const readable = (all_text.match(/[\p{L}\p{N}]/gu) ?? []).length >= 2;


  const logos = (logo_answer.logoAnnotations ?? [])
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
