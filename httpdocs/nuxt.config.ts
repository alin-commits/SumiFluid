// https://nuxt.com/docs/api/configuration/nuxt-config

const siteName =
  process.env.NUXT_PUBLIC_SITE_NAME ||
  process.env.NUXT_SITE_NAME ||
  "Sumifluid | Hidraulica, Neumatica y Vacio en Elche";
const siteUrl =
  process.env.NUXT_PUBLIC_SITE_URL ||
  process.env.NUXT_SITE_URL ||
  "https://sumifluid.es";
const siteDescription =
  process.env.NUXT_PUBLIC_SITE_DESCRIPTION ||
  "Suministro de productos y soluciones de hidraulica, neumatica y vacio en Elche.";
const siteKeywords = process.env.NUXT_PUBLIC_SITE_KEYWORDS || "";
const businessAddress = {
  ...(process.env.NUXT_PUBLIC_ADDRESS_STREET && {
    streetAddress: process.env.NUXT_PUBLIC_ADDRESS_STREET,
  }),
  ...(process.env.NUXT_PUBLIC_ADDRESS_LOCALITY && {
    addressLocality: process.env.NUXT_PUBLIC_ADDRESS_LOCALITY,
  }),
  ...(process.env.NUXT_PUBLIC_ADDRESS_REGION && {
    addressRegion: process.env.NUXT_PUBLIC_ADDRESS_REGION,
  }),
  ...(process.env.NUXT_PUBLIC_ADDRESS_POSTAL_CODE && {
    postalCode: process.env.NUXT_PUBLIC_ADDRESS_POSTAL_CODE,
  }),
  addressCountry: process.env.NUXT_PUBLIC_ADDRESS_COUNTRY || "ES",
};
const businessTelephone = process.env.NUXT_PUBLIC_BUSINESS_TELEPHONE;
const googleTagManagerId = process.env.NUXT_PUBLIC_GTM_ID || "GTM-W5KLSDG2";
const googleAnalyticsId = process.env.NUXT_PUBLIC_GA_ID || "G-926GHL8TSN";

export default defineNuxtConfig({
  runtimeConfig: {
    // Server-only: never exposed to the client. Swap providers by changing
    // AI_PROVIDER + the matching API key env var — no code changes needed.
    aiProvider: process.env.AI_PROVIDER || "gemini",
    geminiApiKey: process.env.GEMINI_API_KEY || "",
    geminiModel: process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
    openaiApiKey: process.env.OPENAI_API_KEY || "",
    openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
    anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
    anthropicModel: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
    // Token de Strapi (tipo "Solo lectura") para leer el single type
    // "Configuración IA" en cada mensaje de chat. Si no está configurado, o
    // si aún no se ha guardado nada en ese panel, el chat usa las variables
    // de entorno de arriba como respaldo.
    // Los tokens de Strapi (~256 caracteres) superan el límite de 255 del
    // panel de variables de entorno de Plesk: en producción, usa
    // STRAPI_AI_CONFIG_TOKEN_FILE con la ruta a un archivo que contenga el
    // token (sin límite de longitud). STRAPI_AI_CONFIG_TOKEN (el valor
    // directo) sigue funcionando para desarrollo local.
    strapiAiConfigToken: process.env.STRAPI_AI_CONFIG_TOKEN || "",
    strapiAiConfigTokenFile: process.env.STRAPI_AI_CONFIG_TOKEN_FILE || "",
    // Token de Strapi con permiso único de "create" sobre chat-log, usado para
    // alimentar el panel de estadísticas del asistente. Sin él, el registro
    // simplemente se desactiva (no afecta al funcionamiento del chat).
    strapiChatLogToken: process.env.STRAPI_CHAT_LOG_TOKEN || "",
    public: {
      strapiUrl: process.env.STRAPI_URL || "http://localhost:1337",
      siteName,
      siteUrl,
      siteDescription,
      siteKeywords,
      businessAddress,
      businessTelephone,
      googleTagManagerId,
      // Feature flag: la sección de presupuesto (tabla de referencias, carrito,
      // botones y página /presupuesto) queda oculta hasta que se cargue el
      // catálogo real de productos. Activar con NUXT_PUBLIC_PRESUPUESTO_ENABLED=true.
      presupuestoEnabled: process.env.NUXT_PUBLIC_PRESUPUESTO_ENABLED === "true",
    },
  },
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  modules: [
    "@nuxt/ui",
    "nuxt-nodemailer",
    "@nuxt/icon",
    "@nuxt/image",
    "@nuxtjs/robots",
    "@nuxtjs/sitemap",
    "nuxt-schema-org",
    "nuxt-strapi-blocks-renderer",
  ],
  icon: {
    clientBundle: {
      scan: true,
      sizeLimitKb: 512,
    },
  },
  css: ["~/assets/css/main.css"],
  ui: {
    colorMode: false,
  },
  nodemailer: {
    from: "",
    host: "",
    port: 465,
    secure: true,
    auth: {
      user: "",
      pass: "",
    },
  },
  image: {
    // Options
  },
  app: {
    head: {
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1, maximum-scale=1",
      title: siteName,
      htmlAttrs: {
        lang: "es",
      },
      link: [
        {
          rel: "icon",
          type: "image/png",
          sizes: "32x32",
          href: "/favicon-32x32.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "16x16",
          href: "/favicon-16x16.png",
        },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
        // Aquí NO va un canonical global. Un canonical fijo a siteUrl hace que
        // cualquier página sin su propio useHead canonicalice a la home y quede
        // fuera del índice: es lo que dejaba las 59 páginas de marca sin
        // indexar. Cada página declara su propio canonical autorreferencial.
      ],
      script: [
        {
          key: "gtm-head",
          innerHTML: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${googleTagManagerId}');`,
        },
        {
          key: "gtag-src",
          src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
          async: true,
        },
        {
          key: "gtag-config",
          innerHTML: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${googleAnalyticsId}');`,
        },
      ],
      noscript: [
        {
          key: "gtm-body",
          tagPosition: "bodyOpen",
          innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=${googleTagManagerId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
        },
      ],
      meta: [
        {
          name: "og:type",
          content: "website",
        },
        {
          name: "og:locale",
          content: "es_ES",
        },
        {
          name: "og:site_name",
          content: siteName,
        },
        {
          name: "description",
          content: siteDescription,
        },
        ...(siteKeywords ? [{ name: "keywords", content: siteKeywords }] : []),
        {
          name: "og:image",
          content: `${siteUrl}/images/logo.png`,
        },
      ],
    },
  },
  site: {
    url: siteUrl,
    name: siteName,
    description: siteDescription,
  },
  schemaOrg: {
    identity: {
      type: "LocalBusiness",
      name: siteName,
      logo: `${siteUrl}/images/logo.png`,
      address: businessAddress,
      ...(businessTelephone ? { telephone: businessTelephone } : {}),
      openingHoursSpecification: [
        {
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:00",
          closes: "18:00",
        },
      ],
    },
  },
  sitemap: {
    autoLastmod: true,
    defaults: {
      changefreq: "weekly",
      priority: 0.8,
    },
    sources: ["/api/sitemap-urls"],
    // /presupuesto redirige a / mientras presupuestoEnabled esté desactivada,
    // y una URL que redirige no debe anunciarse en el sitemap. Al activar la
    // flag vuelve a entrar sola.
    exclude:
      process.env.NUXT_PUBLIC_PRESUPUESTO_ENABLED === "true"
        ? []
        : ["/presupuesto"],
  },
  // nitro: {
  //   prerender: {
  //     failOnError: false,
  //   },
  // },

  routeRules: {
    "/**": {
      robots: {
        index: true, // permite que Google indexe estas páginas (que aparezcan en resultados de búsqueda)
        follow: true, // permite que los rastreadores sigan los enlaces internos de la página
        "max-image-preview": "large", // permite que Google muestre previsualizaciones de imágenes grandes en los resultados de búsqueda (en vez de recortadas o sin imagen)
        "max-snippet": -1, // no hay límite de caracteres para el fragmento de texto (snippet) que Google puede mostrar debajo del título en los resultados
        "max-video-preview": -1, // sin límite de duración para las previsualizaciones de video en los resultados
      },
    },
    "/api/**": {
      robots: false,
    },
    "/aviso-legal": {
      robots: "noindex, follow",
    },
    "/politica-de-privacidad": {
      robots: "noindex, follow",
    },
    "/politica-de-cookies": {
      robots: "noindex, follow",
    },
  },

  robots: {
    groups: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
  },
});
