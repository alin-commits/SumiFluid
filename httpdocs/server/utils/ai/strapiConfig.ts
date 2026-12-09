import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface AiStrapiConfig {
  proveedor: string;
  modelo: string;
  apiKey: string;
}

export interface AiStrapiLookup {
  config: AiStrapiConfig | null;
  /** Motivo por el que config es null, o "ok" si se resolvió bien. Para diagnóstico. */
  estado: string;
}

const CACHE_TTL_MS = 30_000;
let cached: { value: AiStrapiLookup; fetchedAt: number } | null = null;

/**
 * Los tokens de API de Strapi rondan los 256 caracteres, por encima del
 * límite de 255 que impone el panel de variables de entorno de Plesk. Por
 * eso el token se lee preferentemente de un archivo (STRAPI_AI_CONFIG_TOKEN_FILE,
 * una ruta corta sin límite de longitud en el contenido) y, si no está
 * configurado, de la variable de entorno simple (válida en local, donde el
 * .env no tiene esa restricción).
 */
function resolveStrapiAiConfigToken(): { token: string; estado?: string } {
  const config = useRuntimeConfig();

  if (config.strapiAiConfigTokenFile) {
    try {
      const token = readFileSync(resolve(config.strapiAiConfigTokenFile), "utf8").trim();
      if (!token) return { token: "", estado: "archivo-vacio" };
      return { token };
    } catch (error) {
      return {
        token: "",
        estado: `no-se-pudo-leer-archivo:${error instanceof Error ? error.message : "error desconocido"}`,
      };
    }
  }

  if (config.strapiAiConfigToken) {
    return { token: config.strapiAiConfigToken };
  }

  return { token: "", estado: "sin-token-configurado" };
}

/**
 * Lee la configuración del asistente (proveedor, modelo, api key) desde el
 * single type "configuracion-ia" de Strapi, para poder cambiarla desde el
 * panel sin tocar código ni redesplegar. Si Strapi no responde o el token no
 * está configurado, devuelve config: null (con el motivo en "estado") y el
 * llamante cae a las variables de entorno como respaldo.
 */
export async function getAiConfigFromStrapi(): Promise<AiStrapiLookup> {
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.value;
  }

  const config = useRuntimeConfig();
  const { token, estado: tokenEstado } = resolveStrapiAiConfigToken();
  if (!token) {
    const value: AiStrapiLookup = { config: null, estado: tokenEstado ?? "sin-token" };
    cached = { value, fetchedAt: Date.now() };
    return value;
  }

  try {
    const res = await fetch(`${config.public.strapiUrl}/api/configuracion-ia`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      // Diagnóstico temporal: expone longitud y extremos del token leído
      // (no el valor completo) para comparar con el token que debería ser.
      const huella =
        token.length > 16
          ? `${token.slice(0, 8)}...${token.slice(-8)}`
          : "(muy corto)";
      const value: AiStrapiLookup = {
        config: null,
        estado: `strapi-respondio-${res.status}-token(len${token.length}:${huella})`,
      };
      cached = { value, fetchedAt: Date.now() };
      return value;
    }

    const json = await res.json();
    const data = json?.data;

    if (!data?.proveedor || !data?.modelo || !data?.apiKey) {
      const value: AiStrapiLookup = { config: null, estado: "campos-incompletos-en-strapi" };
      cached = { value, fetchedAt: Date.now() };
      return value;
    }

    const value: AiStrapiLookup = {
      config: { proveedor: data.proveedor, modelo: data.modelo, apiKey: data.apiKey },
      estado: "ok",
    };
    cached = { value, fetchedAt: Date.now() };
    return value;
  } catch (error) {
    const value: AiStrapiLookup = {
      config: null,
      estado: `fetch-fallo:${error instanceof Error ? error.message : "error desconocido"}`,
    };
    cached = { value, fetchedAt: Date.now() };
    return value;
  }
}
