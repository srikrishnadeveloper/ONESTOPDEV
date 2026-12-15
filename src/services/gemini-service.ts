import { getSupabaseClient } from "@/lib/supabase";

type GeminiHistoryMessage = { role: string; parts: { text: string }[] };

export class GeminiService {
  // Get a non-streaming response through the Supabase Edge Function. Keeping
  // Gemini server-side prevents the API key from being embedded in static JS.
  async getResponse(_userMessage: string, chatHistory: GeminiHistoryMessage[]) {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase.functions.invoke("gemini-chat", {
      body: { contents: chatHistory },
    });

    if (error) {
      console.error("Error fetching response:", error);
      throw new Error(error.message || "Unable to reach the AI service");
    }

    if (!data?.text) {
      throw new Error(data?.error || "AI service returned an empty response");
    }

    return data.text as string;
  }

  // The edge function returns one completed response. Reveal it progressively
  // locally so the interface keeps the same responsive feel without exposing
  // credentials or requiring a client-side Gemini SDK.
  async getStreamingResponse(
    userMessage: string,
    chatHistory: GeminiHistoryMessage[],
    onUpdate: (text: string, done: boolean) => void,
  ) {
    try {
      const text = await this.getResponse(userMessage, chatHistory);
      const step = Math.max(4, Math.ceil(text.length / 80));

      for (let end = step; end < text.length; end += step) {
        onUpdate(text.slice(0, end), false);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }

      onUpdate(text, true);
      return text;
    } catch (error) {
      console.error("Error fetching streaming response:", error);
      throw error;
    }
  }

  // Format chat history into the format expected by the Gemini API
  formatChatHistory(messages: { type: string; text: string }[]) {
    return messages
      .filter((message) => message.type === "user" || message.type === "ai")
      .map((message) => ({
        role: message.type === "user" ? "user" : "model",
        parts: [{ text: message.text }],
      }));
  }
}

export const geminiService = new GeminiService();
