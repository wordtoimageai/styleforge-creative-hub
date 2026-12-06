import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import {
  GatewayError,
  generateChatCompletion,
  type GeminiChatMessage,
} from "npm:@lovable.dev/ai-gateway@0.1.19";

// Keep the existing primary and fallback choices. Only fall back when the
// gateway confirms the primary model was unavailable before generation began.
const MODELS = ["google/gemini-3.1-flash-image", "google/gemini-2.5-flash-image"] as const;
type ImageModel = (typeof MODELS)[number];

const FACE_PRESERVATION =
  "Preserve the exact identity and natural appearance of the person in the reference: keep their face shape, eyes, nose, lips, hairline, expression, skin tone, age, natural asymmetry, and real skin texture unchanged. Do not beautify, smooth, reshape, de-age, swap, or stylize the face; do not create plastic skin, doll-like features, oversized eyes, or artificial symmetry.";

const PROMPTS = {
  model: () =>
    `Create a natural fashion photograph of the same person in a softly lit studio. ${FACE_PRESERVATION} Keep the original pose, camera angle, body proportions, and framing wherever visible. Change clothing and studio background only; do not invent facial or body details outside the source photo. Use realistic skin texture and gentle, believable lighting. Output one high-quality 3:4 portrait photograph.`,
  tryon: () =>
    `You are a virtual try-on AI. Use the person in the first image and dress them in the garment shown in the second image. ${FACE_PRESERVATION} Keep the original pose, body proportions, crop, background, and camera angle unchanged. Modify clothing only; make it fit the visible body naturally with realistic seams, folds, and fabric texture. Output one realistic 3:4 portrait fashion photograph.`,
  style: (preset: string) => {
    const styleDescriptions: Record<string, string> = {
      eid: "dressed in elegant Eid celebration attire — traditional Bangladeshi festive clothing with rich fabrics, embroidery, and jewel tones",
      casual: "wearing trendy casual streetwear — comfortable yet stylish everyday outfit suitable for Dhaka city life",
      formal: "in sharp formal business attire — professional clothing suitable for corporate Bangladesh",
      wedding: "in stunning Bangladeshi wedding attire — traditional bridal/groom clothing with ornate details and rich colors",
      summer: "in light, breathable summer clothing — bright colors and flowing fabrics perfect for Bangladesh summer",
      winter: "in cozy winter fashion — layered clothing with warm tones suitable for mild Bangladesh winter",
    };
    const desc = styleDescriptions[preset] || styleDescriptions.casual;
    return `You are an AI fashion stylist. Re-style the person in the provided photo ${desc}. ${FACE_PRESERVATION} Keep their pose, body proportions, framing, and camera angle unchanged. Change clothing and only the background details needed to support the style. Keep lighting believable and skin texture natural. Output one realistic 3:4 portrait fashion photograph.`;
  },
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function isValidImage(src: unknown): src is string {
  return typeof src === "string" && (src.startsWith("data:image/") || src.startsWith("http"));
}

function buildMessage(mode: string, userPhoto: string, garmentPhoto: string | undefined, stylePreset: string): GeminiChatMessage {
  const prompt = mode === "tryon"
    ? PROMPTS.tryon()
    : mode === "style"
      ? PROMPTS.style(stylePreset)
      : PROMPTS.model();
  const content = [
    { type: "text" as const, text: prompt },
    { type: "image_url" as const, image_url: { url: userPhoto } },
    ...(mode === "tryon" && garmentPhoto
      ? [{ type: "image_url" as const, image_url: { url: garmentPhoto } }]
      : []),
  ];
  return { role: "user", content };
}

function requestImage(model: ImageModel, message: GeminiChatMessage) {
  return generateChatCompletion({
    model,
    messages: [message],
    modalities: ["image", "text"],
  });
}

function isSafeModelFallback(error: unknown): error is GatewayError {
  return error instanceof GatewayError && error.httpStatus === 404 && error.outcome === "not_started";
}

function gatewayErrorResponse(error: unknown): Response {
  if (!(error instanceof GatewayError)) {
    console.error("generate-image internal error", error instanceof Error ? error.name : "UnknownError");
    return jsonResponse({ error: "Something went wrong while generating. Please try again." }, 500);
  }

  console.error("AI Gateway generation failed", JSON.stringify({
    code: error.code,
    status: error.httpStatus,
    outcome: error.outcome,
    ids: error.ids,
  }));

  if (error.code === "payment_required") {
    return jsonResponse({ error: "AI credits are exhausted. Add credits to keep generating looks.", retryable: true }, 402);
  }
  if (error.code === "rate_limited") {
    return jsonResponse({ error: "Too many requests right now. Wait a moment and try again." }, 429);
  }
  if (error.code === "permission_denied") {
    return jsonResponse({ error: "AI access is blocked for this workspace." }, 403);
  }
  if (error.code === "request_rejected") {
    return jsonResponse({ error: "The AI could not use this photo. Try a clear portrait with the face visible." }, 400);
  }
  if (error.outcome === "unknown") {
    return jsonResponse({ error: "We couldn't confirm whether generation finished. Check Studio before starting another." }, 502);
  }
  if (error.code === "configuration_error" || error.code === "authentication_error") {
    return jsonResponse({ error: "The AI service is temporarily unavailable. Please try again later." }, 503);
  }
  return jsonResponse({ error: "AI generation failed. Please try again." }, 502);
}

async function hasSignedInUser(req: Request): Promise<boolean> {
  const authorization = req.headers.get("Authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!token || !supabaseUrl || !anonKey) return false;

  try {
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await authClient.auth.getUser(token);
    return !error && !!data.user && data.user.is_anonymous !== true;
  } catch {
    return false;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (!(await hasSignedInUser(req))) {
    return jsonResponse({ error: "Please sign in to generate a look." }, 401);
  }

  try {
    const { mode, userPhoto, garmentPhoto, stylePreset } = await req.json().catch(() => ({}));

    // --- input validation -------------------------------------------------
    if (!isValidImage(userPhoto)) {
      return jsonResponse({ error: "A valid photo is required to generate a look." }, 400);
    }
    if (mode === "tryon" && !isValidImage(garmentPhoto)) {
      return jsonResponse({ error: "A valid garment image is required for try-on." }, 400);
    }
    if (mode === "style" && (typeof stylePreset !== "string" || !stylePreset)) {
      return jsonResponse({ error: "Pick a style before generating." }, 400);
    }

    const message = buildMessage(mode, userPhoto, garmentPhoto, stylePreset);
    let response;
    try {
      response = await requestImage(MODELS[0], message);
    } catch (error) {
      if (!isSafeModelFallback(error)) throw error;
      console.warn("Primary image model was unavailable before generation started; using the configured fallback.");
      response = await requestImage(MODELS[1], message);
    }

    const imageUrl = response.choices?.[0]?.message.images?.[0]?.image_url.url;
    if (isValidImage(imageUrl)) return jsonResponse({ image: imageUrl, model: response.model });

    return jsonResponse({
      error: "The AI could not create a look from that photo. Try a clearer portrait with the face visible.",
    }, 422);
  } catch (error) {
    return gatewayErrorResponse(error);
  }
});
