import { supabase } from "@/integrations/supabase/client";
import { getConfiguredBrandId } from "@/brandConfig";
import { trackEvent, type TrackingEvent } from "@/services/geminiService";

export type GenerationMode = "model" | "tryon" | "style";

interface GenerateRequest {
  mode: GenerationMode;
  userPhoto: string; // base64 data URL
  garmentPhoto?: string; // base64 data URL (for tryon)
  stylePreset?: string; // for style mode
}

interface GenerateResponse {
  image: string; // base64 data URL
  error?: string;
  requiresSignIn?: boolean;
  retryable?: boolean;
}

const GENERATION_EVENTS: Record<GenerationMode, TrackingEvent> = {
  model: "model_generation",
  tryon: "try_on",
  style: "style_generation",
};

/** Pull the JSON error message out of a failed function invocation. */
async function readFunctionError(error: unknown): Promise<{ message: string | null; retryable: boolean }> {
  const context = (error as { context?: unknown })?.context;
  if (context instanceof Response) {
    try {
      const body = await context.clone().json() as unknown;
      if (body && typeof body === "object") {
        const record = body as { error?: unknown; retryable?: unknown };
        return {
          message: typeof record.error === "string" ? record.error : null,
          retryable: record.retryable === true,
        };
      }
    } catch {
      /* body was not JSON */
    }
  }
  return { message: null, retryable: false };
}

export async function generateImage(req: GenerateRequest): Promise<GenerateResponse> {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      return { image: "", error: "Could not verify your sign-in. Please try again." };
    }
    if (!session?.user || session.user.is_anonymous === true) {
      return { image: "", error: "Sign in to generate images.", requiresSignIn: true };
    }

    const { data, error } = await supabase.functions.invoke("generate-image", {
      body: req,
    });

    if (error) {
      const status = (error as { context?: { status?: number } })?.context?.status;
      if (status === 401) {
        return { image: "", error: "Sign in to generate images.", requiresSignIn: true };
      }

      const functionError = await readFunctionError(error);
      if (functionError.message) {
        return {
          image: "",
          error: functionError.message,
          retryable: functionError.retryable || status === 402,
        };
      }

      if (status === 429) {
        return { image: "", error: "Too many requests right now. Wait a moment and try again." };
      }
      if (status === 402) {
        return {
          image: "",
          error: "AI credits are exhausted. Add credits to keep generating looks.",
          retryable: true,
        };
      }
      return { image: "", error: error.message || "Failed to generate image" };
    }

    if (data?.error) return { image: "", error: data.error, retryable: data.retryable === true };
    if (!data?.image) return { image: "", error: "No image was generated. Please try again." };

    void trackEvent(getConfiguredBrandId(), GENERATION_EVENTS[req.mode]);
    return { image: data.image };
  } catch (e) {
    console.error("generateImage failed:", e);
    return { image: "", error: "Network problem. Check your connection and try again." };
  }
}
