/**
 * Feedback + usage analytics. Both are best-effort: a failure here must never
 * block the user from continuing.
 */
import { supabase } from "@/integrations/supabase/client";

function sanitize(text: string): string {
  return text.replace(/[<>]/g, "").trim().slice(0, 500);
}

export const analyticsService = {
  async recordUsage(feature: string, success: boolean, confidence?: string) {
    try {
      const { data } = await supabase.auth.getUser();
      const userId = data.user?.id;
      if (!userId) return;
      await supabase
        .from("usage_events")
        .insert({ user_id: userId, feature, success, confidence: confidence ?? null });
    } catch {
      /* analytics must never break the experience */
    }
  },

  async sendFeedback(input: {
    feature: string;
    helpful: boolean;
    comment?: string;
    confidence?: string;
  }): Promise<boolean> {
    try {
      const { data } = await supabase.auth.getUser();
      const userId = data.user?.id;
      if (!userId) return false;
      const { error } = await supabase.from("ai_feedback").insert({
        user_id: userId,
        feature: input.feature,
        helpful: input.helpful,
        comment: input.comment ? sanitize(input.comment) : null,
        confidence: input.confidence ?? null,
      });
      return !error;
    } catch {
      return false;
    }
  },
};
