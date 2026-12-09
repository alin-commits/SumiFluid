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
  /** Diagnóstico: "ok" si la config vino de Strapi correctamente. */
  strapiEstado: string;
}

/**
 * Construye el proveedor de IA activo a partir del single type "Configuración
 * IA" de Strapi (proveedor, modelo, api key) — es la única fuente, sin plan B
 * por variables de entorno: así un fallo se ve de inmediato en vez de caer en
 * silencio a un proveedor antiguo. No se cachea el proveedor entre
 * peticiones: un cambio guardado en Strapi se aplica en el siguiente
 * mensaje, sin reiniciar nada.
 */
export async function getAiProvider(): Promise<AiProviderResult> {
  const { config: strapiConfig, estado } = await getAiConfigFromStrapi();

  if (!strapiConfig) {
    throw new Error(
      `No se pudo leer "Configuración IA" desde Strapi (${estado}). Revisa el panel en Strapi y el token STRAPI_AI_CONFIG_TOKEN_FILE.`,
    );
  }

  const providerName = strapiConfig.proveedor.toLowerCase();
  const { modelo, apiKey } = strapiConfig;

  if (providerName === "gemini") {
    return {
      provider: createGeminiProvider(apiKey, modelo),
      proveedor: "gemini",
      modelo,
      strapiEstado: estado,
    };
  }

  if (providerName === "openai") {
    return {
      provider: createOpenAiProvider(apiKey, modelo),
      proveedor: "openai",
      modelo,
      strapiEstado: estado,
    };
  }

  if (providerName === "anthropic") {
    return {
      provider: createAnthropicProvider(apiKey, modelo),
      proveedor: "anthropic",
      modelo,
      strapiEstado: estado,
    };
  }

  throw new Error(
    `Proveedor de IA desconocido "${providerName}" en Strapi. Debe ser "gemini", "openai" o "anthropic".`,
  );
}
