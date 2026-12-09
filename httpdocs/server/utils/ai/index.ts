import type { AiProvider } from "./types";
import { createAnthropicProvider } from "./providers/anthropic";
import { createGeminiProvider } from "./providers/gemini";
import { createOpenAiProvider } from "./providers/openai";
import { getAiConfigFromStrapi } from "./strapiConfig";

export type { AiProvider, ChatMessage } from "./types";

export interface AiProviderResult {
  provider: AiProvider;
  proveedor: string;
  modelo: string;
  /** Diagnóstico: de dónde salió la config ("ok" = Strapi; si no, el motivo del fallback). */
  strapiEstado: string;
}

/**
 * Construye el proveedor de IA activo. Prioriza la configuración guardada en
 * el panel de Strapi ("configuracion-ia"); si no hay ninguna (o Strapi no
 * responde), cae a las variables de entorno AI_PROVIDER / *_API_KEY / *_MODEL.
 * No se cachea el proveedor entre peticiones: así un cambio guardado en
 * Strapi se aplica en el siguiente mensaje, sin reiniciar nada.
 */
export async function getAiProvider(): Promise<AiProviderResult> {
  const { config: strapiConfig, estado: strapiEstado } = await getAiConfigFromStrapi();
  const config = useRuntimeConfig();

  const providerName = (
    strapiConfig?.proveedor ||
    config.aiProvider ||
    "gemini"
  ).toLowerCase();

  if (providerName === "gemini") {
    const apiKey = strapiConfig?.apiKey || config.geminiApiKey;
    const modelo =
      strapiConfig?.modelo || config.geminiModel || "gemini-flash-lite-latest";
    if (!apiKey) {
      throw new Error(
        "Falta la API key de Gemini (configúrala en Strapi > Configuración IA, o en GEMINI_API_KEY)",
      );
    }
    return {
      provider: createGeminiProvider(apiKey, modelo),
      proveedor: "gemini",
      modelo,
      strapiEstado,
    };
  }

  if (providerName === "openai") {
    const apiKey = strapiConfig?.apiKey || config.openaiApiKey;
    const modelo = strapiConfig?.modelo || config.openaiModel || "gpt-4o-mini";
    if (!apiKey) {
      throw new Error(
        "Falta la API key de OpenAI (configúrala en Strapi > Configuración IA, o en OPENAI_API_KEY)",
      );
    }
    return {
      provider: createOpenAiProvider(apiKey, modelo),
      proveedor: "openai",
      modelo,
      strapiEstado,
    };
  }

  if (providerName === "anthropic") {
    const apiKey = strapiConfig?.apiKey || config.anthropicApiKey;
    const modelo =
      strapiConfig?.modelo || config.anthropicModel || "claude-opus-5-5";
    if (!apiKey) {
      throw new Error(
        "Falta la API key de Anthropic (configúrala en Strapi > Configuración IA, o en ANTHROPIC_API_KEY)",
      );
    }
    return {
      provider: createAnthropicProvider(apiKey, modelo),
      proveedor: "anthropic",
      modelo,
      strapiEstado,
    };
  }

  throw new Error(
    `Proveedor de IA desconocido "${providerName}". Debe ser "gemini", "openai" o "anthropic".`,
  );
}
