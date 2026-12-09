import Anthropic from "@anthropic-ai/sdk";
import type { AiProvider, ChatMessage } from "../types";

export function createAnthropicProvider(
  apiKey: string,
  model: string,
): AiProvider {
  const client = new Anthropic({ apiKey });

  return {
    async chat(messages: ChatMessage[], systemPrompt: string) {
      const response = await client.beta.messages.create({
        model,
        max_tokens: 800,
        system: systemPrompt,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      });

      if (response.stop_reason === "refusal") {
        throw new Error(
          `Anthropic refused the request (category: ${response.stop_details?.category ?? "unknown"})`,
        );
      }

      const text = response.content
        .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
        .map((block) => block.text)
        .join("")
        .trim();

      if (!text) {
        throw new Error(
          `Anthropic returned no text (stop_reason: ${response.stop_reason ?? "unknown"})`,
        );
      }

      return {
        text,
        tokensEntrada: response.usage?.input_tokens,
        tokensSalida: response.usage?.output_tokens,
      };
    },
  };
}
