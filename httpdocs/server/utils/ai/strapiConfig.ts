export interface AiStrapiConfig {
  proveedor: string;
  modelo: string;
  apiKey: string;
}

const CACHE_TTL_MS = 30_000;
let cached: { value: AiStrapiConfig | null; fetchedAt: number } | null = null;

/**
 * Lee la configuración del asistente (proveedor, modelo, api key) desde el
 * single type "configuracion-ia" de Strapi, para poder cambiarla desde el
 * panel sin tocar código ni redesplegar. Si Strapi no responde o el token no
 * está configurado, devuelve null y el llamante cae a las variables de
 * entorno (NUXT_PUBLIC_STRAPI_URL / AI_PROVIDER / etc.) como respaldo.
 */
export async function getAiConfigFromStrapi(): Promise<AiStrapiConfig | null> {
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.value;
  }

  const config = useRuntimeConfig();
  if (!config.strapiAiConfigToken) {
    cached = { value: null, fetchedAt: Date.now() };
    return null;
  }

  try {
    const res = await fetch(`${config.public.strapiUrl}/api/configuracion-ia`, {
      headers: { Authorization: `Bearer ${config.strapiAiConfigToken}` },
    });

    if (!res.ok) {
      cached = { value: null, fetchedAt: Date.now() };
      return null;
    }

    const json = await res.json();
    const data = json?.data;

    if (!data?.proveedor || !data?.modelo || !data?.apiKey) {
      cached = { value: null, fetchedAt: Date.now() };
      return null;
    }

    const value: AiStrapiConfig = {
      proveedor: data.proveedor,
      modelo: data.modelo,
      apiKey: data.apiKey,
    };
    cached = { value, fetchedAt: Date.now() };
    return value;
  } catch {
    cached = { value: null, fetchedAt: Date.now() };
    return null;
  }
}
